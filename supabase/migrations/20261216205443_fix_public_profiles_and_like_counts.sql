-- Two permission bugs found in the baseline, plus a key cleanup on review_likes.

------------------------------------------------------------------------------
-- 1. public_profiles: readable by everyone, writable by no one
------------------------------------------------------------------------------
-- With security_invoker on, the view ran with the visitor's rights, and the
-- profiles RLS rule only lets a user read their own row. Every reviewer except
-- the viewer came back as null ("Anonymous"). Running as the view owner lets it
-- read all rows, while it still exposes only id, username and avatar_url.
alter view public.public_profiles set (security_invoker = false);

-- A simple view is updatable, and it had GRANT ALL. As a definer view that
-- would let anyone edit other users' profiles through it, so it is read-only.
revoke all on public.public_profiles from anon, authenticated;
grant select on public.public_profiles to anon, authenticated;

------------------------------------------------------------------------------
-- 2. review_likes: the (review, user) pair is the key
------------------------------------------------------------------------------
-- The surrogate id duplicated the existing UNIQUE (review_id, user_id).
-- review_id also becomes bigint to match reviews.id.
alter table public.review_likes drop constraint review_likes_pkey;
alter table public.review_likes drop constraint review_likes_review_id_user_id_key;
-- Drops review_likes_id_seq with it (the sequence is OWNED BY the column).
alter table public.review_likes drop column id;

alter table public.review_likes
  alter column review_id type bigint,
  alter column review_id set not null,
  alter column user_id set not null,
  add constraint review_likes_pkey primary key (review_id, user_id);

------------------------------------------------------------------------------
-- 3. like_count is maintained by a trigger
------------------------------------------------------------------------------
-- increment/decrement_like_count ran with the caller's rights, and reviews has
-- no UPDATE policy, so their UPDATE matched no rows and like_count stayed 0.
-- They were also callable by anyone, so making them security definer would
-- have let anyone inflate counts. A trigger only fires on a real like/unlike.
create function public.sync_review_like_count()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.reviews
      set like_count = coalesce(like_count, 0) + 1
      where id = new.review_id;
  else
    update public.reviews
      set like_count = greatest(coalesce(like_count, 0) - 1, 0)
      where id = old.review_id;
  end if;
  return null;
end;
$$;

-- Only the trigger should run it. Default privileges granted EXECUTE to the
-- API roles; firing a trigger does not need EXECUTE.
revoke execute on function public.sync_review_like_count() from public, anon, authenticated;

create trigger review_likes_sync_like_count
  after insert or delete on public.review_likes
  for each row execute function public.sync_review_like_count();

drop function public.increment_like_count(integer);
drop function public.decrement_like_count(integer);

-- Correct the counts the old functions never updated.
update public.reviews r
  set like_count = (
    select count(*) from public.review_likes l where l.review_id = r.id
  );
