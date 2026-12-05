-- TECHITHON'27 Seed Data (Catalog, Configurable Settings, Events, Games & Questions)
-- NOTE: Contains NO fake participant PII and NO unverified winner records.
-- Official dates, contacts, logos, and prize details are configurable via Admin -> Settings.

insert into public.site_settings (key, value, description)
values
  (
    'festival_info',
    '{
      "name": "TECHITHON''27",
      "edition": "2027",
      "tagline": "WHERE INNOVATION MEETS IMAGINATION.",
      "subtitle": "Explore technology. Challenge possibilities. Build the future.",
      "start_date": "2027-02-18T09:00:00+05:30",
      "end_date": "2027-02-20T18:00:00+05:30",
      "date_display": "February 18–20, 2027 (Configurable Placeholder)",
      "venue": "Atharva University Campus, Malad West, Mumbai (Configurable Placeholder)",
      "is_date_confirmed": false,
      "registration_open": true
    }'::jsonb,
    'Primary festival metadata, countdown target, and venue configuration'
  ),
  (
    'university_info',
    '{
      "name": "Atharva University",
      "location": "Mumbai, Maharashtra, India",
      "tagline": "Empowering Innovation, Research, and Engineering Excellence",
      "description": "Atharva University, Mumbai fosters a vibrant academic ecosystem rooted in hands-on engineering, applied research, interdisciplinary collaboration, and student-led technological innovation.",
      "website_url": "https://atharvauniversity.edu.in",
      "highlights": [
        "Dedicated innovation labs and project incubation spaces",
        "Student-driven technical chapters and engineering communities",
        "Industry-aligned curriculum across Computing, AI, Electronics, and Design",
        "Collaborative campus environment supporting hackathons and exhibitions"
      ]
    }'::jsonb,
    'Official Atharva University introduction and verified link configuration'
  ),
  (
    'contact_info',
    '{
      "email": "techithon@atharvauniversity.edu.in (Placeholder)",
      "phone": "+91 022 0000 0000 (Placeholder)",
      "address": "Atharva Educational Complex, Malad-Marve Road, Malad West, Mumbai, Maharashtra",
      "is_verified": false,
      "socials": {
        "instagram": "https://instagram.com",
        "linkedin": "https://linkedin.com",
        "github": "https://github.com",
        "youtube": "https://youtube.com"
      }
    }'::jsonb,
    'Festival contact details and social links'
  ),
  (
    'registration_custom_fields',
    '[
      {
        "id": "github_url",
        "label": "GitHub / Portfolio URL",
        "type": "text",
        "placeholder": "https://github.com/username",
        "required": false
      },
      {
        "id": "experience_level",
        "label": "Technical Experience Level",
        "type": "select",
        "options": ["Beginner", "Intermediate", "Advanced"],
        "required": false
      }
    ]'::jsonb,
    'Admin-configurable additional fields rendered on the participant registration form'
  )
on conflict (key) do nothing;

-- Event Categories (8 core tracks)
insert into public.event_categories (name, slug, description, icon, sort_order)
values
  ('Coding', 'coding', 'Competitive programming, algorithms, and high-speed problem solving.', 'Code2', 1),
  ('Artificial Intelligence', 'artificial-intelligence', 'Machine learning, generative AI, computer vision, and data science.', 'BrainCircuit', 2),
  ('Robotics', 'robotics', 'Autonomous bots, rover challenges, and embedded hardware control.', 'Bot', 3),
  ('Web Development', 'web-development', 'Full-stack product engineering, UI architecture, and rapid web builds.', 'Globe', 4),
  ('Gaming', 'gaming', 'Competitive esports tournaments and real-time strategy arenas.', 'Gamepad2', 5),
  ('Electronics', 'electronics', 'IoT prototypes, PCB design, and digital circuit debugging.', 'Cpu', 6),
  ('Innovation and Startups', 'innovation-startups', 'Tech entrepreneurship, product pitching, and venture ideation.', 'Rocket', 7),
  ('Technical Quizzes', 'technical-quizzes', 'Rapid-fire engineering, CS fundamentals, and emerging tech trivia.', 'Sparkles', 8)
on conflict (slug) do nothing;

-- Events (8 flagship competitions across categories)
with cat as (select id, slug from public.event_categories)
insert into public.events (
  category_id, slug, title, short_description, description, rules, eligibility,
  banner_url, participation_mode, min_team_size, max_team_size,
  event_date, start_time, end_time, venue, registration_deadline,
  capacity, is_registration_open, is_featured, prize_details, organizing_department, contact_person, contact_email
)
values
  (
    (select id from cat where slug = 'coding'),
    'code-pulse-27',
    'CodePulse''27 Algorithmic Sprint',
    'High-intensity competitive programming challenge testing data structures, dynamic programming, and algorithmic speed.',
    'CodePulse''27 brings together top student programmers to solve multi-tier algorithmic challenges under strict time and memory constraints.',
    E'1. Participants must bring their valid college ID and TECHITHON''27 registration QR pass.\n2. Standard languages supported: C++, Java, Python 3.\n3. Any form of plagiarism or AI-assisted code generation during the live round leads to immediate disqualification.\n4. Judges'' decision on tie-breakers (time penalty) is final.',
    'Open to undergraduate and postgraduate engineering & CS students.',
    '/images/events/coding.svg',
    'both', 1, 2,
    '2027-02-18', '10:00', '13:30', 'Lab Complex A — Block 2 (Configurable)', '2027-02-16T23:59:00+05:30',
    120, true, true,
    '{"first": "Trophy + Merit Certificate + Prize Pool (Configurable)", "second": "Medal + Merit Certificate", "third": "Merit Certificate"}'::jsonb,
    'Department of Computer Engineering', 'Faculty Coordinator (Configurable)', 'techithon@atharvauniversity.edu.in'
  ),
  (
    (select id from cat where slug = 'artificial-intelligence'),
    'neural-forge-hackathon',
    'NeuralForge AI Hackathon',
    'Build, fine-tune, and deploy intelligent AI systems solving real-world campus, healthcare, or sustainability problems.',
    'A 24-hour applied Artificial Intelligence sprint where teams architect end-to-end LLM, vision, or predictive ML applications and pitch live to an industry jury.',
    E'1. Teams of 2 to 4 members.\n2. Problem statements are released at the opening ceremony.\n3. Open-source frameworks and pretrained weights are permitted with proper attribution.\n4. Final submission must include working demo and repository.',
    'Open to all college students with valid institutional ID.',
    '/images/events/ai.svg',
    'team', 2, 4,
    '2027-02-18', '11:00', '18:00', 'Innovation Auditorium (Configurable)', '2027-02-16T23:59:00+05:30',
    60, true, true,
    '{"first": "Winner Trophy + Incubation Showcase + Prize (Configurable)", "second": "Runner-up Trophy + Certificate", "third": "Merit Certificate"}'::jsonb,
    'Department of AI & Data Science', 'AI Track Lead (Configurable)', 'techithon@atharvauniversity.edu.in'
  ),
  (
    (select id from cat where slug = 'robotics'),
    'autonomous-rover-arena',
    'RoboTitan Autonomous Arena',
    'Design and navigate custom-built autonomous and RC rovers through obstacle, ramp, and precision tracks.',
    'Engineering meets kinetic precision. Teams engineer line-following and obstacle-evading robots to complete multi-stage terrain courses in record time.',
    E'1. Maximum bot dimensions: 30cm x 30cm x 25cm.\n2. Battery voltage must not exceed 12V DC.\n3. Arena calibration is allotted 3 minutes per team.\n4. Track penalties apply for manual intervention.',
    'Open to diploma, UG, and PG students across all engineering streams.',
    '/images/events/robotics.svg',
    'team', 2, 4,
    '2027-02-19', '09:30', '16:00', 'Central Quadrangle Arena (Configurable)', '2027-02-16T23:59:00+05:30',
    40, true, true,
    '{"first": "Championship Trophy + Robotics Grant (Configurable)", "second": "Silver Medal + Certificate", "third": "Bronze Medal + Certificate"}'::jsonb,
    'Department of Electronics & Robotics', 'Robotics Coordinator (Configurable)', 'techithon@atharvauniversity.edu.in'
  ),
  (
    (select id from cat where slug = 'web-development'),
    'webcraft-studio',
    'WebCraft Full-Stack Studio',
    'Architect and ship a production-ready responsive web application from brief to deployment in 6 hours.',
    'Focused on modern web architecture, accessibility, performance, and design craft. Participants turn a surprise product brief into a live deployed web app.',
    E'1. Individual or duo participation.\n2. All code must be written during the event window.\n3. Scoring criteria: UX/UI craft (30%), Engineering & Security (40%), Innovation (30%).',
    'Open to all students interested in frontend, backend, or UI/UX.',
    '/images/events/webdev.svg',
    'both', 1, 2,
    '2027-02-19', '10:00', '16:30', 'Design & Computing Studio (Configurable)', '2027-02-16T23:59:00+05:30',
    80, true, true,
    '{"first": "Best Product Engineering Award (Configurable)", "second": "Runner-up Award", "third": "Best UI Craft Mention"}'::jsonb,
    'Department of Information Technology', 'Web Track Coordinator (Configurable)', 'techithon@atharvauniversity.edu.in'
  ),
  (
    (select id from cat where slug = 'electronics'),
    'silicon-spark-iot',
    'SiliconSpark IoT & Circuit Lab',
    'Debug complex hardware schematics and assemble live microcontroller telemetry nodes on the bench.',
    'Two-round electronics showdown combining circuit fault diagnostics with rapid ESP32/Arduino sensor-to-cloud prototyping.',
    E'1. Standard lab components and oscilloscopes are provided at benches.\n2. Participants may bring personal multimeters.\n3. Safety compliance is mandatory during power-on tests.',
    'Open to Electronics, Electrical, and Mechatronics students.',
    '/images/events/electronics.svg',
    'team', 2, 3,
    '2027-02-19', '11:00', '15:30', 'VLSI & Embedded Lab (Configurable)', '2027-02-16T23:59:00+05:30',
    50, true, false,
    '{"first": "Hardware Kit + Trophy (Configurable)", "second": "Merit Certificate", "third": "Merit Certificate"}'::jsonb,
    'Department of Electronics & Telecommunication', 'Hardware Lead (Configurable)', 'techithon@atharvauniversity.edu.in'
  ),
  (
    (select id from cat where slug = 'innovation-startups'),
    'ignite-pitch-summit',
    'Ignite Tech Startup Pitch',
    'Present disruptive technology ventures to founders, mentors, and campus incubation leads.',
    'Turn technical prototypes into viable ventures. Finalists deliver a 7-minute pitch followed by a sharp 5-minute jury Q&A.',
    E'1. Pitch deck (max 10 slides) must be submitted before round start.\n2. Working MVP or clickable prototype earns bonus points.\n3. Ideas must address a clear technological or social challenge.',
    'Open to student founders and innovators across all disciplines.',
    '/images/events/startup.svg',
    'team', 1, 4,
    '2027-02-20', '10:30', '15:00', 'Seminar Hall A (Configurable)', '2027-02-16T23:59:00+05:30',
    45, true, false,
    '{"first": "Best Venture Pitch + Incubation Mentorship (Configurable)", "second": "Runner-up Citation", "third": "Jury Special Mention"}'::jsonb,
    'Atharva Innovation & Entrepreneurship Cell', 'E-Cell Coordinator (Configurable)', 'techithon@atharvauniversity.edu.in'
  ),
  (
    (select id from cat where slug = 'gaming'),
    'cyber-arena-esports',
    'CyberArena Tactical Esports',
    'LAN tactical team championship featuring bracketed qualifiers and live main-stage finals.',
    'Organized competitive gaming tournament testing team coordination, tactical discipline, and reaction speed on campus LAN rigs.',
    E'1. Squad of 5 players.\n2. Standard tournament anti-cheat and fair-play rules apply.\n3. Players must report 20 minutes prior to bracket match.',
    'Open to college students with valid festival registration pass.',
    '/images/events/gaming.svg',
    'team', 5, 5,
    '2027-02-20', '09:30', '17:00', 'Esports Arena — Hall B (Configurable)', '2027-02-16T23:59:00+05:30',
    32, true, false,
    '{"first": "Champions Trophy + Gear Peripherals (Configurable)", "second": "Runner-up Certificate", "third": "Semi-finalist Recognition"}'::jsonb,
    'Student Technical Council', 'Gaming Marshal (Configurable)', 'techithon@atharvauniversity.edu.in'
  ),
  (
    (select id from cat where slug = 'technical-quizzes'),
    'quantum-quiz-bowl',
    'Quantum Tech Quiz Bowl',
    'Multi-round buzzer battle covering computing history, cybersecurity, AI breakthroughs, and systems architecture.',
    'Fast-paced individual and duo quiz championship starting with a timed qualifier and culminating in a live stage buzzer finale.',
    E'1. Electronic devices are prohibited during all quiz rounds.\n2. Negative marking applies in rapid-fire buzzer rounds.\n3. Quizmaster''s ruling is final.',
    'Open to all registered festival participants.',
    '/images/events/quiz.svg',
    'both', 1, 2,
    '2027-02-18', '14:30', '17:00', 'Main Auditorium (Configurable)', '2027-02-16T23:59:00+05:30',
    150, true, false,
    '{"first": "Quiz Champion Trophy (Configurable)", "second": "Medal + Certificate", "third": "Merit Certificate"}'::jsonb,
    'Department of Computer Science', 'Quizmaster Team (Configurable)', 'techithon@atharvauniversity.edu.in'
  )
on conflict (slug) do nothing;

-- Event Schedules (3-Day Festival Timeline)
insert into public.event_schedules (event_id, day_number, title, description, start_time, end_time, venue, stage)
select e.id, 1, 'Opening Ceremony & Keynote', 'Inauguration of TECHITHON''27 at Atharva University.', '2027-02-18T09:00:00+05:30', '2027-02-18T10:00:00+05:30', 'Main Auditorium', 'Main Stage'
from public.events e where e.slug = 'code-pulse-27'
and not exists (select 1 from public.event_schedules where title = 'Opening Ceremony & Keynote');

insert into public.event_schedules (event_id, day_number, title, description, start_time, end_time, venue, stage)
select e.id, 1, 'CodePulse''27 Algorithmic Sprint', 'Main competitive programming round.', '2027-02-18T10:00:00+05:30', '2027-02-18T13:30:00+05:30', e.venue, 'Computing Track'
from public.events e where e.slug = 'code-pulse-27'
and not exists (select 1 from public.event_schedules where title = 'CodePulse''27 Algorithmic Sprint');

insert into public.event_schedules (event_id, day_number, title, description, start_time, end_time, venue, stage)
select e.id, 1, 'NeuralForge AI Hackathon Kickoff', 'Problem statement reveal and team sprint start.', '2027-02-18T11:00:00+05:30', '2027-02-18T18:00:00+05:30', e.venue, 'AI Arena'
from public.events e where e.slug = 'neural-forge-hackathon'
and not exists (select 1 from public.event_schedules where title = 'NeuralForge AI Hackathon Kickoff');

insert into public.event_schedules (event_id, day_number, title, description, start_time, end_time, venue, stage)
select e.id, 1, 'Quantum Tech Quiz Bowl', 'Qualifier & stage buzzer finals.', '2027-02-18T14:30:00+05:30', '2027-02-18T17:00:00+05:30', e.venue, 'Main Stage'
from public.events e where e.slug = 'quantum-quiz-bowl'
and not exists (select 1 from public.event_schedules where title = 'Quantum Tech Quiz Bowl');

insert into public.event_schedules (event_id, day_number, title, description, start_time, end_time, venue, stage)
select e.id, 2, 'RoboTitan Autonomous Trials', 'Calibration & obstacle course runs.', '2027-02-19T09:30:00+05:30', '2027-02-19T16:00:00+05:30', e.venue, 'Robotics Arena'
from public.events e where e.slug = 'autonomous-rover-arena'
and not exists (select 1 from public.event_schedules where title = 'RoboTitan Autonomous Trials');

insert into public.event_schedules (event_id, day_number, title, description, start_time, end_time, venue, stage)
select e.id, 2, 'WebCraft Full-Stack Studio', '6-hour web build & live jury review.', '2027-02-19T10:00:00+05:30', '2027-02-19T16:30:00+05:30', e.venue, 'Computing Track'
from public.events e where e.slug = 'webcraft-studio'
and not exists (select 1 from public.event_schedules where title = 'WebCraft Full-Stack Studio');

insert into public.event_schedules (event_id, day_number, title, description, start_time, end_time, venue, stage)
select e.id, 2, 'SiliconSpark IoT & Circuit Lab', 'Embedded debugging & telemetry bench.', '2027-02-19T11:00:00+05:30', '2027-02-19T15:30:00+05:30', e.venue, 'Hardware Lab'
from public.events e where e.slug = 'silicon-spark-iot'
and not exists (select 1 from public.event_schedules where title = 'SiliconSpark IoT & Circuit Lab');

insert into public.event_schedules (event_id, day_number, title, description, start_time, end_time, venue, stage)
select e.id, 3, 'Ignite Tech Startup Pitch', 'Venture pitch finals and mentorship showcase.', '2027-02-20T10:30:00+05:30', '2027-02-20T15:00:00+05:30', e.venue, 'Startup Stage'
from public.events e where e.slug = 'ignite-pitch-summit'
and not exists (select 1 from public.event_schedules where title = 'Ignite Tech Startup Pitch');

insert into public.event_schedules (event_id, day_number, title, description, start_time, end_time, venue, stage)
select e.id, 3, 'CyberArena Esports Finals & Valedictory', 'Grand LAN finals and official winner felicitation.', '2027-02-20T15:00:00+05:30', '2027-02-20T18:00:00+05:30', 'Main Auditorium', 'Main Stage'
from public.events e where e.slug = 'cyber-arena-esports'
and not exists (select 1 from public.event_schedules where title = 'CyberArena Esports Finals & Valedictory');

-- Interactive Games (5 official playable modules)
insert into public.games (slug, title, description, game_type, time_limit_seconds, max_points, is_active, config)
values
  ('tech-quiz', 'Tech Quiz Blitz', 'Answer 5 curated CS, AI, systems, and web engineering MCQs before the server timer runs out.', 'quiz', 180, 100, true, '{"questions_per_round": 5}'::jsonb),
  ('coding-challenge', 'Coding Challenge', 'Solve algorithmic logic & output-prediction coding problems with difficulty tiers and test-case verification.', 'coding', 600, 150, true, '{"supported_modes": ["output_trace", "sandbox_runner"]}'::jsonb),
  ('memory-challenge', 'Circuit Memory Matrix', 'Flip and match futuristic tech architecture pairs in minimum moves and fastest time.', 'memory', 180, 120, true, '{"levels": {"easy": 6, "medium": 8, "hard": 10}}'::jsonb),
  ('puzzle-challenge', 'Cipher & Logic Puzzle', 'Crack binary sequences, bitwise ciphers, and algorithmic riddles against the clock.', 'puzzle', 240, 120, true, '{"questions_per_round": 3}'::jsonb),
  ('daily-challenge', 'Daily Tech Challenge', 'One curated engineering puzzle every day. One attempt per participant per day.', 'daily', 120, 50, true, '{"once_per_day": true}'::jsonb)
on conflict (slug) do nothing;

-- Seed Game Questions + Private Answer Keys via admin-equivalent SQL block
do $$
declare
  v_quiz_id uuid;
  v_coding_id uuid;
  v_puzzle_id uuid;
  v_daily_id uuid;
  v_qid uuid;
begin
  select id into v_quiz_id from public.games where slug = 'tech-quiz';
  select id into v_coding_id from public.games where slug = 'coding-challenge';
  select id into v_puzzle_id from public.games where slug = 'puzzle-challenge';
  select id into v_daily_id from public.games where slug = 'daily-challenge';

  if not exists (select 1 from public.game_questions where game_id = v_quiz_id) then
    -- Quiz Q1
    insert into public.game_questions (game_id, difficulty, prompt, question_type, options, points)
    values (v_quiz_id, 'easy', 'Which HTTP status code indicates that a request succeeded and a new resource was created?', 'mcq', '["200 OK", "201 Created", "204 No Content", "301 Moved Permanently"]'::jsonb, 20)
    returning id into v_qid;
    insert into private.game_question_keys (question_id, correct_answer, explanation) values (v_qid, '201 Created', '201 Created confirms a new resource was successfully provisioned.');

    -- Quiz Q2
    insert into public.game_questions (game_id, difficulty, prompt, question_type, options, points)
    values (v_quiz_id, 'medium', 'In OAuth 2.0 Authorization Code Flow, what does PKCE primarily protect against?', 'mcq', '["SQL injection on token tables", "Authorization code interception attacks", "DNS cache poisoning", "Cross-site stylesheet injection"]'::jsonb, 20)
    returning id into v_qid;
    insert into private.game_question_keys (question_id, correct_answer, explanation) values (v_qid, 'Authorization code interception attacks', 'PKCE binds the token exchange to a cryptographic code_verifier.');

    -- Quiz Q3
    insert into public.game_questions (game_id, difficulty, prompt, question_type, options, points)
    values (v_quiz_id, 'medium', 'What is the average-case time complexity of looking up a key in a well-distributed hash table?', 'mcq', '["O(1)", "O(log n)", "O(n)", "O(n log n)"]'::jsonb, 20)
    returning id into v_qid;
    insert into private.game_question_keys (question_id, correct_answer, explanation) values (v_qid, 'O(1)', 'Hash tables provide constant average-time lookup.');

    -- Quiz Q4
    insert into public.game_questions (game_id, difficulty, prompt, question_type, options, points)
    values (v_quiz_id, 'hard', 'In PostgreSQL, which feature enforces row-by-row access control directly at the database engine level?', 'mcq', '["Foreign Key Constraints", "Row Level Security (RLS)", "Materialized Views", "Write-Ahead Logging"]'::jsonb, 20)
    returning id into v_qid;
    insert into private.game_question_keys (question_id, correct_answer, explanation) values (v_qid, 'Row Level Security (RLS)', 'RLS policies filter rows per SQL role and session context.');

    -- Quiz Q5
    insert into public.game_questions (game_id, difficulty, prompt, question_type, options, points)
    values (v_quiz_id, 'easy', 'Which data structure operates strictly on a Last-In, First-Out (LIFO) principle?', 'mcq', '["Queue", "Stack", "Min-Heap", "B-Tree"]'::jsonb, 20)
    returning id into v_qid;
    insert into private.game_question_keys (question_id, correct_answer, explanation) values (v_qid, 'Stack', 'Stacks push and pop from the top in LIFO order.');

    -- Quiz Q6
    insert into public.game_questions (game_id, difficulty, prompt, question_type, options, points)
    values (v_quiz_id, 'hard', 'Which Transformer mechanism allows a model to weigh relationships between all tokens in a sequence simultaneously?', 'mcq', '["Max Pooling", "Self-Attention", "Batch Normalization", "K-Means Clustering"]'::jsonb, 20)
    returning id into v_qid;
    insert into private.game_question_keys (question_id, correct_answer, explanation) values (v_qid, 'Self-Attention', 'Self-attention computes pairwise compatibility scores across tokens.');
  end if;

  if not exists (select 1 from public.game_questions where game_id = v_puzzle_id) then
    -- Puzzle Q1
    insert into public.game_questions (game_id, difficulty, prompt, question_type, options, points)
    values (v_puzzle_id, 'easy', 'What is the decimal value of the binary number 101101?', 'logic', '["41", "45", "47", "53"]'::jsonb, 40)
    returning id into v_qid;
    insert into private.game_question_keys (question_id, correct_answer, explanation) values (v_qid, '45', '32 + 8 + 4 + 1 = 45.');

    -- Puzzle Q2
    insert into public.game_questions (game_id, difficulty, prompt, question_type, options, points)
    values (v_puzzle_id, 'medium', 'Find the next number in the sequence: 2, 6, 12, 20, 30, ?', 'logic', '["38", "40", "42", "44"]'::jsonb, 40)
    returning id into v_qid;
    insert into private.game_question_keys (question_id, correct_answer, explanation) values (v_qid, '42', 'Differences increase by 2 (+4, +6, +8, +10, +12).');

    -- Puzzle Q3
    insert into public.game_questions (game_id, difficulty, prompt, question_type, options, points)
    values (v_puzzle_id, 'hard', 'In a 3-bit XOR cipher, if plaintext is 101 and key is 011, what is the ciphertext?', 'logic', '["110", "111", "010", "001"]'::jsonb, 40)
    returning id into v_qid;
    insert into private.game_question_keys (question_id, correct_answer, explanation) values (v_qid, '110', '1^0=1, 0^1=1, 1^1=0 -> 110.');
  end if;

  if not exists (select 1 from public.game_questions where game_id = v_coding_id) then
    -- Coding Q1
    insert into public.game_questions (game_id, difficulty, prompt, question_type, options, starter_code, sample_cases, points)
    values (
      v_coding_id, 'easy',
      'Trace the exact stdout output of this algorithm for input nums = [2, 7, 11, 15], target = 9.',
      'coding',
      '["0,1", "1,2", "0,2", "2,3"]'::jsonb,
      E'function twoSum(nums, target) {\n  const map = new Map();\n  for (let i = 0; i < nums.length; i++) {\n    const need = target - nums[i];\n    if (map.has(need)) return `${map.get(need)},${i}`;\n    map.set(nums[i], i);\n  }\n}\nconsole.log(twoSum([2, 7, 11, 15], 9));',
      '[{"input": "nums = [2,7,11,15], target = 9", "output": "0,1"}]'::jsonb,
      50
    )
    returning id into v_qid;
    insert into private.game_question_keys (question_id, correct_answer, explanation) values (v_qid, '0,1', 'Indices 0 (2) and 1 (7) sum to 9.');

    -- Coding Q2
    insert into public.game_questions (game_id, difficulty, prompt, question_type, options, starter_code, sample_cases, points)
    values (
      v_coding_id, 'medium',
      'What does the following recursion return for compute(5)?',
      'coding',
      '["15", "16", "25", "32"]'::jsonb,
      E'function compute(n) {\n  if (n <= 0) return 1;\n  return compute(n - 1) + n;\n}\nconsole.log(compute(5));',
      '[{"input": "n = 5", "output": "16"}]'::jsonb,
      50
    )
    returning id into v_qid;
    insert into private.game_question_keys (question_id, correct_answer, explanation) values (v_qid, '16', '1 + 1 + 2 + 3 + 4 + 5 = 16.');

    -- Coding Q3
    insert into public.game_questions (game_id, difficulty, prompt, question_type, options, starter_code, sample_cases, points)
    values (
      v_coding_id, 'hard',
      'What is the final value printed for bitMystery(13)?',
      'coding',
      '["2", "3", "4", "5"]'::jsonb,
      E'function bitMystery(n) {\n  let c = 0;\n  while (n > 0) {\n    n &= (n - 1);\n    c++;\n  }\n  return c;\n}\nconsole.log(bitMystery(13));',
      '[{"input": "n = 13 (1101 in binary)", "output": "3"}]'::jsonb,
      50
    )
    returning id into v_qid;
    insert into private.game_question_keys (question_id, correct_answer, explanation) values (v_qid, '3', 'Brian Kernighan''s algorithm counts set bits; 13 (1101) has 3 set bits.');
  end if;

  if not exists (select 1 from public.game_questions where game_id = v_daily_id) then
    insert into public.game_questions (game_id, difficulty, prompt, question_type, options, points, active_date)
    values (
      v_daily_id, 'medium',
      'Daily Engineering Challenge: Which PostgreSQL index type is specifically optimized for indexing JSONB keys and containment queries (@>)?',
      'daily',
      '["B-Tree", "GIN (Generalized Inverted Index)", "Hash", "BRIN"]'::jsonb,
      50,
      current_date
    )
    returning id into v_qid;
    insert into private.game_question_keys (question_id, correct_answer, explanation) values (v_qid, 'GIN (Generalized Inverted Index)', 'GIN indexes efficiently index composite values like JSONB documents and arrays.');
  end if;
end $$;

-- Announcements
insert into public.announcements (title, content, category, is_pinned, is_published)
select 'TECHITHON''27 Portal Live — Registrations Open', 'Welcome to the official TECHITHON''27 digital portal for Atharva University, Mumbai. Sign in with Google OAuth 2.0 to claim your unique TECH27 registration pass and enroll in technical tracks.', 'registration', true, true
where not exists (select 1 from public.announcements where title = 'TECHITHON''27 Portal Live — Registrations Open');

insert into public.announcements (title, content, category, is_pinned, is_published)
select 'Festival Schedule & Venue Configuration Notice', 'Event dates, venues, and prize pools are currently configurable by festival administrators. Watch this feed for confirmed round timings and room allocations.', 'schedule', false, true
where not exists (select 1 from public.announcements where title = 'Festival Schedule & Venue Configuration Notice');

-- Sponsors (Configurable placeholders)
insert into public.sponsors (name, category, logo_url, website_url, description, sort_order, is_active)
select 'Atharva Innovation Council', 'Academic', '/images/sponsors/aic.svg', 'https://atharvauniversity.edu.in', 'University academic innovation & research partner.', 1, true
where not exists (select 1 from public.sponsors where name = 'Atharva Innovation Council');

insert into public.sponsors (name, category, logo_url, website_url, description, sort_order, is_active)
select 'Techithon Cloud Partner (Configurable)', 'Platinum', '/images/sponsors/cloud.svg', 'https://vercel.com', 'Replace with confirmed Platinum Sponsor via Admin Dashboard.', 2, true
where not exists (select 1 from public.sponsors where name = 'Techithon Cloud Partner (Configurable)');

insert into public.sponsors (name, category, logo_url, website_url, description, sort_order, is_active)
select 'Campus Developer Guild (Configurable)', 'Community', '/images/sponsors/guild.svg', 'https://github.com', 'Replace with confirmed Community Partner via Admin Dashboard.', 3, true
where not exists (select 1 from public.sponsors where name = 'Campus Developer Guild (Configurable)');

-- Gallery (Approved Festival Showcase Illustrations — no invented past editions)
insert into public.gallery (title, caption, category, image_url, is_approved, sort_order)
select 'AI & Neural Systems Showcase', 'Interactive machine learning demos and neural architecture exhibits planned for TECHITHON''27.', 'Exhibitions', '/images/gallery/ai-showcase.svg', true, 1
where not exists (select 1 from public.gallery where title = 'AI & Neural Systems Showcase');

insert into public.gallery (title, caption, category, image_url, is_approved, sort_order)
select 'Autonomous Robotics Arena', 'Precision rover arena and embedded hardware proving grounds.', 'Competitions', '/images/gallery/robotics-arena.svg', true, 2
where not exists (select 1 from public.gallery where title = 'Autonomous Robotics Arena');

insert into public.gallery (title, caption, category, image_url, is_approved, sort_order)
select 'Full-Stack Engineering Labs', 'Collaborative coding sprints and rapid web prototyping workshops.', 'Workshops', '/images/gallery/fullstack-labs.svg', true, 3
where not exists (select 1 from public.gallery where title = 'Full-Stack Engineering Labs');

insert into public.gallery (title, caption, category, image_url, is_approved, sort_order)
select 'Campus Innovation Hub', 'Student founders, mentors, and interdisciplinary engineering teams collaborating at Atharva University.', 'Student Activities', '/images/gallery/innovation-hub.svg', true, 4
where not exists (select 1 from public.gallery where title = 'Campus Innovation Hub');
