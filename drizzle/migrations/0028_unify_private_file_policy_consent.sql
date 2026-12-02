COMMENT ON COLUMN public.profiles.consent_at IS 'Tidpunkt då användaren godkände integritetspolicyn, inklusive delning av uppladdat CV och profilbild med skolor enligt policyn. NULL = ej godkänt.';
COMMENT ON COLUMN public.profiles.cv_consent_at IS 'DEPRECATED: replaced by consent_at; retained only as historical data.';
COMMENT ON COLUMN public.profiles.avatar_consent_at IS 'DEPRECATED: replaced by consent_at; retained only as historical data.';

CREATE OR REPLACE FUNCTION public.school_applicants(p_assignment_id uuid)
RETURNS TABLE(substitute_id uuid,full_name text,phone text,subjects text[],has_cv boolean,status text,created_at timestamptz,rating_avg numeric,rating_count integer)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE v_school uuid;
BEGIN
  SELECT school_id INTO v_school FROM public.assignments WHERE id=p_assignment_id;
  IF NOT COALESCE(public.can_manage_school(v_school),false) THEN RAISE EXCEPTION 'Du får inte se sökande för detta uppdrag'; END IF;
  RETURN QUERY SELECT p.id,p.full_name,p.phone,p.subjects,(p.cv_file_path IS NOT NULL AND p.consent_at IS NOT NULL),ap.status,ap.created_at,
  (SELECT round(avg(r.score),1) FROM public.ratings r WHERE r.substitute_id=p.id),(SELECT count(*)::int FROM public.ratings r WHERE r.substitute_id=p.id)
  FROM public.assignment_applications ap JOIN public.profiles p ON p.id=ap.substitute_id
  WHERE ap.assignment_id=p_assignment_id AND public.same_sandbox(p.id,v_school) AND p.deactivated_at IS NULL ORDER BY ap.created_at,p.id;
END $$;

CREATE OR REPLACE FUNCTION public.school_assignments_page(p_limit integer DEFAULT 25,p_offset integer DEFAULT 0)
RETURNS TABLE(id uuid,subject text,assignment_date date,start_time time,end_time time,description text,compensation text,status assignment_status,substitute_id uuid,substitute_name text,substitute_phone text,substitute_rating_avg numeric,substitute_rating_count integer,completed boolean,rated boolean,created_at timestamptz,applicant_count integer,cancellation_status text,has_cv boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=public AS $$
  WITH jobs AS (SELECT a.* FROM public.assignments a WHERE a.school_id=public.my_school_id()
  ORDER BY a.assignment_date DESC,a.start_time DESC,a.id LIMIT greatest(1,least(coalesce(p_limit,25),100)) OFFSET greatest(0,coalesce(p_offset,0))),
  scores AS (SELECT r.substitute_id,round(avg(r.score),1) avg_score,count(*)::int rating_count FROM public.ratings r WHERE r.substitute_id IN (SELECT assigned_substitute_id FROM jobs) GROUP BY r.substitute_id)
  SELECT a.id,a.subject,a.assignment_date,a.start_time,a.end_time,a.description,a.compensation,a.status,p.id,p.full_name,p.phone,sc.avg_score,coalesce(sc.rating_count,0),public.assignment_completed(a.id),
  EXISTS(SELECT 1 FROM public.ratings r WHERE r.assignment_id=a.id),a.created_at,
  (SELECT count(*)::int FROM public.assignment_applications ap WHERE ap.assignment_id=a.id AND ap.status='pending'),
  (SELECT c.status FROM public.cancellation_requests c WHERE c.assignment_id=a.id ORDER BY (c.status='pending') DESC,c.created_at DESC LIMIT 1),
  (p.cv_file_path IS NOT NULL AND p.consent_at IS NOT NULL AND public.can_view_substitute(p.id))
  FROM jobs a LEFT JOIN public.profiles p ON p.id=a.assigned_substitute_id AND public.same_sandbox(p.id,a.school_id) LEFT JOIN scores sc ON sc.substitute_id=p.id
  ORDER BY a.assignment_date DESC,a.start_time DESC,a.id
$$;

CREATE OR REPLACE FUNCTION public.admin_substitutes_page(p_limit integer DEFAULT 50, p_offset integer DEFAULT 0)
RETURNS TABLE(id uuid, full_name text, email text, phone text, approved boolean, background_status background_status, school_name text, graduation_year integer, subjects text[], availability text, has_cv boolean, is_test boolean, rating_avg numeric, rating_count integer)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  IF NOT COALESCE(public.is_admin(),false) OR NOT public.profile_active(auth.uid()) THEN RAISE EXCEPTION 'Endast admin'; END IF;
  RETURN QUERY SELECT p.id,p.full_name,p.email,p.phone,p.approved,p.background_status,
  p.school_name,p.graduation_year,p.subjects,p.availability,(p.cv_file_path IS NOT NULL AND p.consent_at IS NOT NULL),p.is_test,
  coalesce(rs.avg_score,0),coalesce(rs.rating_count,0)
  FROM public.profiles p
  LEFT JOIN LATERAL (SELECT round(avg(r.score),1) avg_score,count(*)::int rating_count
    FROM public.ratings r WHERE r.substitute_id=p.id) rs ON true
  WHERE NOT EXISTS(SELECT 1 FROM public.school_members m WHERE m.user_id=p.id)
  ORDER BY p.created_at DESC,p.id
  LIMIT LEAST(GREATEST(COALESCE(p_limit,50),1),100) OFFSET GREATEST(COALESCE(p_offset,0),0);
END $function$;