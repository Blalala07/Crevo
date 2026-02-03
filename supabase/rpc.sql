-- RPC for tracking views securely
create or replace function increment_post_view(post_id uuid)
returns void
language plpgsql
security definer
as $$
begin
  insert into post_analytics (post_id, views, last_updated_at)
  values (post_id, 1, now())
  on conflict (post_id)
  do update set 
    views = post_analytics.views + 1,
    last_updated_at = now();
end;
$$;

-- Allow public access to this function
grant execute on function increment_post_view(uuid) to anon, authenticated;
