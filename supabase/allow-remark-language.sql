-- Lets remarks use any language. Faculty names, departments and designations stay filtered.
-- Paste this whole file into the Supabase SQL Editor and press Run. Safe to run more than once.

create or replace function public.submit_rating(
  p_faculty_id          uuid,
  p_evaluation_fairness integer,
  p_behaviour           integer,
  p_internals           integer,
  p_teaching_quality    integer,
  p_cat1_band           text default null,
  p_cat2_band           text default null,
  p_tee_band            text default null,
  p_remark              text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid       uuid := private.require_vit_user();
  v_remark    text := nullif(btrim(coalesce(p_remark, '')), '');
  v_rating_id uuid;
begin
  if not exists (select 1 from public.faculty f where f.id = p_faculty_id and not f.hidden) then
    raise exception 'FACULTY_NOT_FOUND';
  end if;

  perform private.hit_rate_limit(private.one_way_code(v_uid::text || ':limits'), 'submit_rating', 60);

  if v_remark is not null then
    if char_length(v_remark) < 3 or char_length(v_remark) > 600 then
      raise exception 'REMARK_LENGTH';
    end if;
  end if;

  insert into private.ratings as r (
    faculty_id, rater_code, evaluation_fairness, behaviour, internals,
    teaching_quality, cat1_band, cat2_band, tee_band
  )
  values (
    p_faculty_id,
    private.one_way_code(v_uid::text || ':' || p_faculty_id::text),
    p_evaluation_fairness, p_behaviour, p_internals, p_teaching_quality,
    p_cat1_band, p_cat2_band, p_tee_band
  )
  on conflict (faculty_id, rater_code) do update
    set evaluation_fairness = excluded.evaluation_fairness,
        behaviour           = excluded.behaviour,
        internals           = excluded.internals,
        teaching_quality    = excluded.teaching_quality,
        cat1_band           = excluded.cat1_band,
        cat2_band           = excluded.cat2_band,
        tee_band            = excluded.tee_band,
        updated_at          = now()
  returning r.id into v_rating_id;

  if v_remark is null then
    delete from public.remarks m where m.rating_id = v_rating_id;
  else
    insert into public.remarks as m (faculty_id, rating_id, body)
    values (p_faculty_id, v_rating_id, v_remark)
    on conflict (rating_id) do update
      set body = excluded.body
    where m.body is distinct from excluded.body;
  end if;
end;
$$;
