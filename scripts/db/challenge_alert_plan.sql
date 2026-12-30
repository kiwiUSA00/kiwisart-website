
-- Challenge alerts: when someone finishes a challenge, tell the other people on the same link who turned alerts on.
create table if not exists public.ch_push_log(run_code text primary key, at timestamptz not null default now());
alter table public.ch_push_log enable row level security;
comment on table public.ch_push_log is 'One row per challenge run that has already sent its alert, so a run can only alert once. Touched only by _ch_push_plan.';

create or replace function public._ch_push_plan(p_table text, p_run text, p_pid text)
 returns json language plpgsql security definer set search_path to 'public' as $fn$
declare v text; nm text; g text; lv text; mine text[]; targets text[]; n int; rk int; subs json; gname text; t text; b text; k1 numeric; k2 numeric; k3 numeric;
  names constant jsonb := '{"tally": "Tally", "overlap": "Tally Stack", "slide": "Tally Slide", "slideduel": "Tally Duel", "split": "Split", "sixes": "Sixes", "spokes": "Spokes", "ripple": "Ripple", "balance": "Balance", "linkup": "LinkUp", "bounce": "Bounce", "crease": "Crease", "rain": "Rain", "lineup": "LineUp", "lineuprun": "LineUp Run", "lineupduel": "LineUp Duel", "cipher": "Cipher", "chain": "Chain", "wordfall": "Wordfall", "hive": "Hive", "infill": "Infill", "herd": "Herd", "twofold": "Twofold", "blanks": "Blanks", "strike": "Strike", "trace": "Trace", "wordlite": "WordLite", "tilt": "Tilt", "exitwords": "Exit Words", "keypad": "Keypad", "wordscales": "Word Scales", "outlier": "Outlier", "globe": "Globe", "ballpark": "Ballpark", "timeline": "Timeline", "drift": "Drift", "slugger": "Slugger", "hoops": "Hoops", "skeet": "Skeet", "ramp": "Ramp", "toss": "Toss", "shove": "Shove", "posts": "Posts", "pin": "Pin", "archery": "Archery", "biathlon": "Biathlon", "darts": "Darts", "sticky": "Sticky", "stones": "Stones", "slalom": "Slalom", "bowls": "Bowls", "spare": "Spare", "skijump": "Ski Jump", "pinround": "Pin Round", "break": "Break", "penalty": "Penalty", "siege": "Siege", "plink": "Plink", "stackem": "Stack ''Em", "pinball": "Pinball", "brick": "Brick", "labyrinth": "Labyrinth", "coil": "Coil", "puck": "Puck", "crossing": "Crossing", "chomp": "Chomp", "jam": "Jam", "crowns": "Crowns", "merge": "Merge", "sweep": "Sweep", "tiles": "Tiles", "glint": "Glint", "snapshot": "Snapshot", "spark": "Spark", "twist": "Twist", "unfold": "Unfold", "pyramid": "Pyramid", "deal": "Deal", "tray": "Tray", "strokes": "Strokes", "shut": "Shut", "stack": "Stack", "eights": "Eights", "zilch": "Zilch", "shoe": "Shoe", "rack": "Rack", "line": "Line", "topdog": "Top Dog", "tumble": "Tumble", "speed": "Speed", "huddle": "Huddle", "sow": "Sow", "knight": "Knight", "drop": "Drop", "junction": "Junction", "gammon": "Gammon", "hop": "Hop", "wrap": "Wrap", "flip": "Flip", "squeeze": "Squeeze", "pinch": "Pinch"}'::jsonb;
  ord text;
begin
  if p_table not in ('game_runs','split_runs','sticky_runs') or coalesce(p_run,'') = '' then return null; end if;
  mine := array(select public._my_pids(p_pid));
  if p_table = 'game_runs' then
    select r.vs, r.name, r.game, r.level, coalesce(r.putts,0), r.secs, coalesce(r.hints,0) into v, nm, g, lv, k1, k2, k3 from public.game_runs r
      where r.code = p_run and public._ppid(r.pid) = any(mine) and r.created_at > now() - interval '10 minutes';
  elsif p_table = 'split_runs' then
    select r.vs, r.name, 'split', r.level, r.secs, coalesce(r.hints,0), 0 into v, nm, g, lv, k1, k2, k3 from public.split_runs r
      where r.code = p_run and public._ppid(r.pid) = any(mine) and r.created_at > now() - interval '10 minutes';
  else
    select r.vs, r.name, 'sticky', r.level, r.balls, r.secs, 0 into v, nm, g, lv, k1, k2, k3 from public.sticky_runs r
      where r.code = p_run and public._ppid(r.pid) = any(mine) and r.created_at > now() - interval '10 minutes';
  end if;
  if v is null or v = '' then return null; end if;
  insert into public.ch_push_log(run_code) values (p_run) on conflict do nothing;
  if not found then return null; end if;

  with rows as (
    select r.code, public._ppid(r.pid) pid, coalesce(r.putts,0)::numeric sa, r.secs::numeric sb, coalesce(r.hints,0)::numeric sc from public.game_runs r where p_table = 'game_runs' and r.game = g and (r.vs = v or r.code = v)
    union all select r.code, public._ppid(r.pid), r.secs::numeric, coalesce(r.hints,0)::numeric, 0 from public.split_runs r where p_table = 'split_runs' and (r.vs = v or r.code = v)
    union all select r.code, public._ppid(r.pid), r.balls::numeric, r.secs::numeric, 0 from public.sticky_runs r where p_table = 'sticky_runs' and (r.vs = v or r.code = v)
  ), who as (
    select rr.pid from rows rr where rr.code <> p_run
    union select public._ppid(gr.pid) from public.game_races gr where gr.code = v
  )
  select (select count(*) from rows), (select 1 + count(*) from rows rr where (rr.sa, rr.sb, rr.sc) < (k1, k2, k3)),
         (select array_agg(distinct w.pid) from who w where coalesce(w.pid,'') <> '' and not (w.pid = any(mine)))
    into n, rk, targets;
  if targets is null or array_length(targets,1) is null then return null; end if;

  gname := coalesce(names->>g, initcap(g));
  if g <> 'sticky' and g <> 'slide' and lv in ('easy','medium','hard','insane') then gname := gname || ' ' || initcap(lv); end if;
  nm := coalesce(nullif(trim(nm),''),'A friend');
  ord := rk || case when rk % 100 between 11 and 13 then 'th' when rk % 10 = 1 then 'st' when rk % 10 = 2 then 'nd' when rk % 10 = 3 then 'rd' else 'th' end;
  t := '🎯 ' || nm || ' played ' || gname;
  b := case when n <= 1 then nm || ' has played your challenge. Your move.'
            else nm || ' is ' || ord || ' of ' || n || ' so far. Tap to see the standings.' end;
  select coalesce(json_agg(json_build_object('endpoint',s.endpoint,'p256dh',s.p256dh,'auth',s.auth)),'[]') into subs
    from (select distinct on (ps.endpoint) ps.endpoint, ps.p256dh, ps.auth from public.push_subs ps
          where ps.pid in (select public._my_pids(x) from unnest(targets[1:40]) x) limit 80) s;
  return json_build_object('subs',subs,'title',t,'body',b,'url','https://kiwisart.com/games/#challenges','tag','ch-'||v);
end $fn$;
revoke all on function public._ch_push_plan(text,text,text) from public, anon, authenticated;
grant execute on function public._ch_push_plan(text,text,text) to service_role;
