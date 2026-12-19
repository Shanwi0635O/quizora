-- =============================================================================
-- Quizora - Seed Data (5 Categories, 5 Quizzes, 50 Questions, 200 Options)
-- Run this file SECOND in the Supabase SQL Editor (after schema.sql).
-- =============================================================================

-- Helper function for clean seeding (dropped at the end of this script)
CREATE OR REPLACE FUNCTION pg_temp.seed_question(
  p_quiz_id UUID,
  p_order INTEGER,
  p_text TEXT,
  p_difficulty TEXT,
  p_opt0 TEXT,
  p_opt1 TEXT,
  p_opt2 TEXT,
  p_opt3 TEXT,
  p_correct_index INTEGER,
  p_explanation TEXT
) RETURNS VOID
LANGUAGE plpgsql
AS $$
DECLARE
  v_q_id UUID;
  v_opt0_id UUID;
  v_opt1_id UUID;
  v_opt2_id UUID;
  v_opt3_id UUID;
  v_correct_id UUID;
BEGIN
  INSERT INTO public.questions (quiz_id, question_text, difficulty, order_index)
  VALUES (p_quiz_id, p_text, p_difficulty, p_order)
  RETURNING id INTO v_q_id;

  INSERT INTO public.question_options (question_id, option_text, option_index)
  VALUES (v_q_id, p_opt0, 0) RETURNING id INTO v_opt0_id;

  INSERT INTO public.question_options (question_id, option_text, option_index)
  VALUES (v_q_id, p_opt1, 1) RETURNING id INTO v_opt1_id;

  INSERT INTO public.question_options (question_id, option_text, option_index)
  VALUES (v_q_id, p_opt2, 2) RETURNING id INTO v_opt2_id;

  INSERT INTO public.question_options (question_id, option_text, option_index)
  VALUES (v_q_id, p_opt3, 3) RETURNING id INTO v_opt3_id;

  v_correct_id := CASE p_correct_index
    WHEN 0 THEN v_opt0_id
    WHEN 1 THEN v_opt1_id
    WHEN 2 THEN v_opt2_id
    ELSE v_opt3_id
  END;

  INSERT INTO public.answer_keys (question_id, correct_option_id, explanation)
  VALUES (v_q_id, v_correct_id, p_explanation);
END;
$$;

DO $$
DECLARE
  v_cat_html UUID;
  v_cat_js UUID;
  v_cat_py UUID;
  v_cat_dbms UUID;
  v_cat_cn UUID;
  v_quiz_id UUID;
BEGIN
  -- ---------------------------------------------------------------------------
  -- 1. CATEGORIES
  -- ---------------------------------------------------------------------------
  INSERT INTO public.categories (name, slug, description, icon)
  VALUES ('HTML and CSS', 'html-and-css', 'Semantic markup, responsive layouts, Flexbox, Grid, and modern styling.', 'Layout')
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description
  RETURNING id INTO v_cat_html;

  INSERT INTO public.categories (name, slug, description, icon)
  VALUES ('JavaScript', 'javascript', 'Core language fundamentals, closures, async programming, and DOM APIs.', 'Code2')
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description
  RETURNING id INTO v_cat_js;

  INSERT INTO public.categories (name, slug, description, icon)
  VALUES ('Python Programming', 'python-programming', 'Data structures, functions, OOP, and Pythonic idioms.', 'Terminal')
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description
  RETURNING id INTO v_cat_py;

  INSERT INTO public.categories (name, slug, description, icon)
  VALUES ('Database Management Systems', 'database-management-systems', 'Relational algebra, SQL queries, normalization, and transactions.', 'Database')
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description
  RETURNING id INTO v_cat_dbms;

  INSERT INTO public.categories (name, slug, description, icon)
  VALUES ('Computer Networks', 'computer-networks', 'OSI model, TCP/IP, routing, DNS, HTTP, and network security.', 'Network')
  ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description
  RETURNING id INTO v_cat_cn;

  -- ---------------------------------------------------------------------------
  -- 2. QUIZ 1: HTML and CSS (10 MCQs)
  -- ---------------------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM public.quizzes WHERE title = 'HTML5 & Modern CSS Fundamentals') THEN
    INSERT INTO public.quizzes (category_id, title, description, difficulty, time_limit_seconds, passing_percentage, is_published, is_archived)
    VALUES (
      v_cat_html,
      'HTML5 & Modern CSS Fundamentals',
      'Test your understanding of semantic HTML elements, CSS specificity, Flexbox, Grid, and responsive design.',
      'beginner',
      600,
      50,
      TRUE,
      FALSE
    )
    RETURNING id INTO v_quiz_id;

    PERFORM pg_temp.seed_question(v_quiz_id, 1,
      'Which HTML5 element is specifically intended to represent self-contained content such as a blog post or news story?',
      'easy',
      '<section>', '<article>', '<aside>', '<div>',
      1, '<article> represents independent, self-contained content that can be distributed or reused on its own.');

    PERFORM pg_temp.seed_question(v_quiz_id, 2,
      'Which CSS property controls the stacking order of positioned elements along the z-axis?',
      'easy',
      'z-index', 'stack-order', 'layer-index', 'position-depth',
      0, 'z-index specifies the stack order of an element with a position value other than static.');

    PERFORM pg_temp.seed_question(v_quiz_id, 3,
      'In CSS Flexbox, which property aligns flex items along the cross axis?',
      'medium',
      'justify-content', 'flex-direction', 'align-items', 'flex-wrap',
      2, 'justify-content aligns items along the main axis, whereas align-items aligns them along the cross axis.');

    PERFORM pg_temp.seed_question(v_quiz_id, 4,
      'What does the CSS box-sizing: border-box; declaration do?',
      'medium',
      'Removes all margins from the element',
      'Includes padding and border within the element''s specified width and height',
      'Converts inline elements to block elements',
      'Adds a default 1px solid border around the box',
      1, 'With border-box, width and height include content, padding, and border, making layout sizing predictable.');

    PERFORM pg_temp.seed_question(v_quiz_id, 5,
      'Which HTML attribute provides alternative text for an image if it cannot be displayed and improves accessibility for screen readers?',
      'easy',
      'title', 'src', 'alt', 'aria-label-img',
      2, 'The alt attribute provides descriptive fallback text for images and is read by assistive technologies.');

    PERFORM pg_temp.seed_question(v_quiz_id, 6,
      'Which CSS selector has the highest specificity among the following?',
      'hard',
      'div.card p', '#header .nav-link', 'ul > li + li', '.btn.btn-primary:hover',
      1, 'An ID selector (#header) contributes (1,0,0) specificity, outweighing any combination of classes and elements.');

    PERFORM pg_temp.seed_question(v_quiz_id, 7,
      'In CSS Grid, what does grid-template-columns: repeat(3, 1fr); create?',
      'medium',
      'Three rows of 1px height',
      'Three equal-width columns sharing available space',
      'A single column repeated three times vertically',
      'Three fixed 100px columns',
      1, 'The fr unit represents a fraction of the available space in the grid container, creating three equal columns.');

    PERFORM pg_temp.seed_question(v_quiz_id, 8,
      'Which meta tag is essential for enabling responsive web design on mobile devices?',
      'easy',
      '<meta name="responsive" content="true">',
      '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
      '<meta name="mobile" content="scale=1">',
      '<meta http-equiv="layout" content="fluid">',
      1, 'The viewport meta tag instructs mobile browsers to match the page width to the device screen width.');

    PERFORM pg_temp.seed_question(v_quiz_id, 9,
      'Which CSS unit is relative to the font-size of the root (<html>) element?',
      'medium',
      'em', 'vh', 'rem', 'px',
      2, 'rem stands for "root em" and always scales relative to the root <html> font size.');

    PERFORM pg_temp.seed_question(v_quiz_id, 10,
      'Which pseudo-class matches an input element that is currently focused by the user via click or keyboard navigation?',
      'easy',
      ':active', ':hover', ':focus', ':visited',
      2, ':focus applies while an element has keyboard or pointer focus, making it vital for accessible forms.');
  END IF;

  -- ---------------------------------------------------------------------------
  -- 3. QUIZ 2: JavaScript (10 MCQs)
  -- ---------------------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM public.quizzes WHERE title = 'JavaScript Core & ES6+ Mastery') THEN
    INSERT INTO public.quizzes (category_id, title, description, difficulty, time_limit_seconds, passing_percentage, is_published, is_archived)
    VALUES (
      v_cat_js,
      'JavaScript Core & ES6+ Mastery',
      'Evaluate your skills in JavaScript scope, closures, promises, array methods, and modern ES6+ syntax.',
      'intermediate',
      600,
      50,
      TRUE,
      FALSE
    )
    RETURNING id INTO v_quiz_id;

    PERFORM pg_temp.seed_question(v_quiz_id, 1,
      'What is the output of typeof null in JavaScript?',
      'easy',
      '"null"', '"undefined"', '"object"', '"boolean"',
      2, 'Due to a historical quirk from the first version of JavaScript, typeof null returns "object".');

    PERFORM pg_temp.seed_question(v_quiz_id, 2,
      'Which keyword declares a block-scoped variable whose reference cannot be reassigned?',
      'easy',
      'var', 'let', 'const', 'static',
      2, 'const creates a block-scoped binding that cannot be reassigned after initialization.');

    PERFORM pg_temp.seed_question(v_quiz_id, 3,
      'What is a closure in JavaScript?',
      'medium',
      'A function that immediately terminates the event loop',
      'A function bundled together with references to its surrounding lexical environment',
      'A method used to close a browser tab programmatically',
      'A syntax error caused by missing curly braces',
      1, 'A closure allows an inner function to remember and access variables from its outer lexical scope even after the outer function returns.');

    PERFORM pg_temp.seed_question(v_quiz_id, 4,
      'Which Array method creates a new array populated with the results of calling a provided function on every element?',
      'easy',
      'forEach()', 'filter()', 'map()', 'reduce()',
      2, 'map() transforms each element and returns a new array of the same length, whereas forEach() returns undefined.');

    PERFORM pg_temp.seed_question(v_quiz_id, 5,
      'What does the === operator check in JavaScript?',
      'easy',
      'Value equality with automatic type coercion',
      'Strict equality of both value and type without coercion',
      'Reference equality only for primitive types',
      'Assignment of a default value',
      1, 'The strict equality operator (===) compares both value and data type without performing type conversion.');

    PERFORM pg_temp.seed_question(v_quiz_id, 6,
      'Which Promise method settles as soon as ANY of the input promises fulfills, or rejects if all input promises reject?',
      'hard',
      'Promise.all()', 'Promise.race()', 'Promise.any()', 'Promise.allSettled()',
      2, 'Promise.any() resolves with the first fulfilled promise and only rejects (with AggregateError) if all promises reject.');

    PERFORM pg_temp.seed_question(v_quiz_id, 7,
      'In the JavaScript event loop, which queue has higher priority after the current call stack empties?',
      'hard',
      'Macrotask queue (e.g., setTimeout)',
      'Microtask queue (e.g., Promise.then)',
      'Animation frame queue',
      'Network I/O queue',
      1, 'Microtasks (such as Promise callbacks) are drained completely before the event loop picks the next macrotask.');

    PERFORM pg_temp.seed_question(v_quiz_id, 8,
      'What does the spread operator (...) do in const copy = { ...original };?',
      'medium',
      'Creates a deep clone of all nested objects',
      'Creates a shallow copy of enumerable own properties into a new object',
      'Freezes the original object against mutations',
      'Converts the object into an array of keys',
      1, 'Object spread copies top-level enumerable own properties into a new object (shallow copy).');

    PERFORM pg_temp.seed_question(v_quiz_id, 9,
      'What is the value returned by an async function that executes return 42;?',
      'medium',
      'The number 42 directly',
      'A Promise that resolves to 42',
      'undefined',
      'A Generator object yielding 42',
      1, 'Every async function always wraps its return value in a resolved Promise.');

    PERFORM pg_temp.seed_question(v_quiz_id, 10,
      'Which DOM method is recommended to attach an event handler without overwriting existing handlers on the same element?',
      'easy',
      'element.onclick =', 'element.addEventListener()', 'element.attach()', 'element.bindEvent()',
      1, 'addEventListener() allows multiple listeners of the same event type to be registered on a single element.');
  END IF;

  -- ---------------------------------------------------------------------------
  -- 4. QUIZ 3: Python Programming (10 MCQs)
  -- ---------------------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM public.quizzes WHERE title = 'Python Programming Essentials') THEN
    INSERT INTO public.quizzes (category_id, title, description, difficulty, time_limit_seconds, passing_percentage, is_published, is_archived)
    VALUES (
      v_cat_py,
      'Python Programming Essentials',
      'Challenge yourself on Python data structures, comprehensions, functions, mutability, and object-oriented concepts.',
      'beginner',
      600,
      50,
      TRUE,
      FALSE
    )
    RETURNING id INTO v_quiz_id;

    PERFORM pg_temp.seed_question(v_quiz_id, 1,
      'Which of the following Python data types is immutable?',
      'easy',
      'list', 'dict', 'set', 'tuple',
      3, 'Tuples are immutable sequences in Python, meaning their elements cannot be modified after creation.');

    PERFORM pg_temp.seed_question(v_quiz_id, 2,
      'What is the output of [x * 2 for x in range(3)] in Python?',
      'easy',
      '[0, 2, 4]', '[2, 4, 6]', '[0, 1, 2]', '[1, 2, 3]',
      0, 'range(3) yields 0, 1, 2; multiplying each by 2 produces [0, 2, 4].');

    PERFORM pg_temp.seed_question(v_quiz_id, 3,
      'What does the *args parameter in a Python function definition allow?',
      'medium',
      'Passing a variable number of keyword arguments as a dictionary',
      'Passing a variable number of positional arguments as a tuple',
      'Enforcing strict type checking on arguments',
      'Making all parameters optional with None defaults',
      1, '*args collects extra positional arguments into a tuple inside the function.');

    PERFORM pg_temp.seed_question(v_quiz_id, 4,
      'Which built-in function returns an iterator of tuples pairing elements from two or more iterables?',
      'medium',
      'enumerate()', 'map()', 'zip()', 'sorted()',
      2, 'zip(a, b) pairs corresponding elements from a and b into tuples until the shortest iterable is exhausted.');

    PERFORM pg_temp.seed_question(v_quiz_id, 5,
      'In Python, what is the difference between == and is?',
      'medium',
      '== checks identity; is checks value equality',
      '== checks value equality; is checks object identity in memory',
      'They are identical in all cases',
      'is only works for integers and booleans',
      1, '== compares values (via __eq__), while is checks whether two references point to the exact same object in memory.');

    PERFORM pg_temp.seed_question(v_quiz_id, 6,
      'What keyword is used in Python to create a generator function that produces values lazily?',
      'medium',
      'return', 'async', 'yield', 'lambda',
      2, 'Using yield turns a function into a generator that pauses state and produces values one at a time.');

    PERFORM pg_temp.seed_question(v_quiz_id, 7,
      'What is the time complexity of looking up a key in a Python dictionary (dict) on average?',
      'hard',
      'O(n)', 'O(log n)', 'O(1)', 'O(n log n)',
      2, 'Python dictionaries are implemented as hash tables, giving O(1) average-case lookup time.');

    PERFORM pg_temp.seed_question(v_quiz_id, 8,
      'Which statement safely opens a file and guarantees it is closed automatically even if an exception occurs?',
      'easy',
      'f = open("data.txt")', 'with open("data.txt") as f:', 'try open("data.txt"):', 'using open("data.txt") as f:',
      1, 'The with context manager automatically invokes __exit__ to close the file when the block ends.');

    PERFORM pg_temp.seed_question(v_quiz_id, 9,
      'What does dict.get("key", "default") return if "key" is not present in the dictionary?',
      'easy',
      'Raises a KeyError', 'Returns None', 'Returns "default"', 'Inserts "key" with value None',
      2, 'dict.get(key, default) returns the specified default value instead of raising KeyError when the key is missing.');

    PERFORM pg_temp.seed_question(v_quiz_id, 10,
      'In Python OOP, what is the purpose of the __init__ method in a class?',
      'easy',
      'It deletes an instance when garbage collected',
      'It initializes the attributes of a newly created instance',
      'It makes the class iterable in a for loop',
      'It converts the object to a string representation',
      1, '__init__ is the initializer method automatically called after an object is created to set up its initial state.');
  END IF;

  -- ---------------------------------------------------------------------------
  -- 5. QUIZ 4: Database Management Systems (10 MCQs)
  -- ---------------------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM public.quizzes WHERE title = 'DBMS & SQL Architecture') THEN
    INSERT INTO public.quizzes (category_id, title, description, difficulty, time_limit_seconds, passing_percentage, is_published, is_archived)
    VALUES (
      v_cat_dbms,
      'DBMS & SQL Architecture',
      'Assess your knowledge of relational databases, normalization, ACID properties, indexing, and SQL joins.',
      'intermediate',
      600,
      50,
      TRUE,
      FALSE
    )
    RETURNING id INTO v_quiz_id;

    PERFORM pg_temp.seed_question(v_quiz_id, 1,
      'Which normal form eliminates partial dependencies of non-prime attributes on a composite primary key?',
      'medium',
      'First Normal Form (1NF)', 'Second Normal Form (2NF)', 'Third Normal Form (3NF)', 'Boyce-Codd Normal Form (BCNF)',
      1, '2NF requires the table to be in 1NF and ensures every non-prime attribute is fully functionally dependent on the entire primary key.');

    PERFORM pg_temp.seed_question(v_quiz_id, 2,
      'In the ACID properties of a database transaction, what does "Isolation" ensure?',
      'medium',
      'Committed data survives system crashes',
      'Concurrent transactions execute without interfering with each other''s intermediate state',
      'All operations in a transaction succeed or none do',
      'Database constraints are checked after every query',
      1, 'Isolation prevents concurrent transactions from observing each other''s uncommitted intermediate changes.');

    PERFORM pg_temp.seed_question(v_quiz_id, 3,
      'Which SQL join returns all rows from the left table and matching rows from the right table, with NULLs where there is no match?',
      'easy',
      'INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'CROSS JOIN',
      1, 'LEFT JOIN (or LEFT OUTER JOIN) preserves every row from the left table even when no matching row exists in the right table.');

    PERFORM pg_temp.seed_question(v_quiz_id, 4,
      'Which SQL clause is used to filter groups created by a GROUP BY clause?',
      'easy',
      'WHERE', 'ORDER BY', 'HAVING', 'DISTINCT',
      2, 'WHERE filters individual rows before grouping, whereas HAVING filters aggregated groups after GROUP BY.');

    PERFORM pg_temp.seed_question(v_quiz_id, 5,
      'What is the primary purpose of a database index (such as a B-Tree index)?',
      'easy',
      'To encrypt table columns automatically',
      'To speed up data retrieval operations at the cost of extra storage and write overhead',
      'To enforce foreign key relationships without constraints',
      'To compress large binary objects',
      1, 'Indexes create an auxiliary lookup structure that accelerates SELECT queries while adding slight overhead to INSERT/UPDATE/DELETE.');

    PERFORM pg_temp.seed_question(v_quiz_id, 6,
      'Which constraint guarantees that every value in a foreign key column matches an existing value in the referenced primary key column (or is NULL)?',
      'easy',
      'Domain integrity', 'Entity integrity', 'Referential integrity', 'Check constraint',
      2, 'Referential integrity ensures relationships between tables remain consistent and prevents orphaned foreign keys.');

    PERFORM pg_temp.seed_question(v_quiz_id, 7,
      'What is the key difference between DELETE and TRUNCATE in SQL?',
      'medium',
      'TRUNCATE can use a WHERE clause; DELETE cannot',
      'DELETE removes rows one by one with logging and supports WHERE; TRUNCATE deallocates all table pages rapidly',
      'DELETE drops the table schema; TRUNCATE keeps it',
      'TRUNCATE cannot be executed on tables with integer primary keys',
      1, 'DELETE is a DML command supporting WHERE filtering, whereas TRUNCATE is a fast DDL-like operation that removes all rows.');

    PERFORM pg_temp.seed_question(v_quiz_id, 8,
      'Which normal form specifically eliminates transitive dependencies between non-key attributes?',
      'medium',
      '1NF', '2NF', '3NF', '4NF',
      2, '3NF requires 2NF and ensures no non-prime attribute depends transitively on the primary key through another non-prime attribute.');

    PERFORM pg_temp.seed_question(v_quiz_id, 9,
      'In PostgreSQL, what does Row Level Security (RLS) allow you to do?',
      'hard',
      'Encrypt the entire database disk volume',
      'Restrict which table rows a user can read or modify based on per-row security policies',
      'Automatically shard tables across multiple servers',
      'Prevent SQL syntax errors at compile time',
      1, 'RLS attaches policies to tables so the database engine filters rows per user/session automatically.');

    PERFORM pg_temp.seed_question(v_quiz_id, 10,
      'Which SQL aggregate function counts all rows in a group, including rows with NULL values?',
      'easy',
      'COUNT(column_name)', 'COUNT(*)', 'SUM(1)', 'TOTAL(*)',
      1, 'COUNT(*) counts every row in the result set, whereas COUNT(column_name) skips NULL values in that column.');
  END IF;

  -- ---------------------------------------------------------------------------
  -- 6. QUIZ 5: Computer Networks (10 MCQs)
  -- ---------------------------------------------------------------------------
  IF NOT EXISTS (SELECT 1 FROM public.quizzes WHERE title = 'Computer Networks & Protocols') THEN
    INSERT INTO public.quizzes (category_id, title, description, difficulty, time_limit_seconds, passing_percentage, is_published, is_archived)
    VALUES (
      v_cat_cn,
      'Computer Networks & Protocols',
      'Test your knowledge of the OSI model, TCP vs UDP, HTTP, DNS, IP addressing, and network security.',
      'intermediate',
      600,
      50,
      TRUE,
      FALSE
    )
    RETURNING id INTO v_quiz_id;

    PERFORM pg_temp.seed_question(v_quiz_id, 1,
      'Which layer of the OSI model is responsible for logical addressing (IP addresses) and packet routing?',
      'easy',
      'Data Link Layer (Layer 2)', 'Network Layer (Layer 3)', 'Transport Layer (Layer 4)', 'Session Layer (Layer 5)',
      1, 'The Network Layer (Layer 3) handles logical IP addressing and determines the best path for routing packets.');

    PERFORM pg_temp.seed_question(v_quiz_id, 2,
      'Which protocol is connectionless, has lower overhead, and does not guarantee packet delivery or ordering?',
      'easy',
      'TCP', 'UDP', 'HTTP', 'FTP',
      1, 'UDP (User Datagram Protocol) is connectionless and prioritizes low latency over reliability.');

    PERFORM pg_temp.seed_question(v_quiz_id, 3,
      'What is the default well-known port number for HTTPS traffic?',
      'easy',
      '22', '80', '443', '8080',
      2, 'HTTPS (HTTP over TLS/SSL) uses port 443 by default, while plain HTTP uses port 80.');

    PERFORM pg_temp.seed_question(v_quiz_id, 4,
      'What is the primary function of DNS (Domain Name System)?',
      'easy',
      'Encrypting packets between client and server',
      'Translating human-readable domain names into IP addresses',
      'Assigning dynamic MAC addresses to switches',
      'Compressing HTTP responses',
      1, 'DNS acts as the internet''s directory, resolving domain names like example.com to numerical IP addresses.');

    PERFORM pg_temp.seed_question(v_quiz_id, 5,
      'In the TCP three-way handshake, what is the exact sequence of control flags exchanged?',
      'medium',
      'SYN -> ACK -> FIN', 'SYN -> SYN-ACK -> ACK', 'ACK -> SYN -> SYN-ACK', 'SYN -> RST -> ACK',
      1, 'A TCP connection is established via SYN from client, SYN-ACK from server, and final ACK from client.');

    PERFORM pg_temp.seed_question(v_quiz_id, 6,
      'Which HTTP status code indicates that the requested resource was not found on the server?',
      'easy',
      '200', '301', '403', '404',
      3, '404 Not Found means the server could not locate the requested resource at the given URL.');

    PERFORM pg_temp.seed_question(v_quiz_id, 7,
      'Which protocol dynamically assigns IP addresses to devices joining a local network?',
      'medium',
      'ARP', 'ICMP', 'DHCP', 'SNMP',
      2, 'DHCP (Dynamic Host Configuration Protocol) automatically leases IP addresses, subnet masks, and gateway info to hosts.');

    PERFORM pg_temp.seed_question(v_quiz_id, 8,
      'How many bits are in an IPv4 address?',
      'easy',
      '16 bits', '32 bits', '64 bits', '128 bits',
      1, 'An IPv4 address consists of 32 bits (4 octets), whereas an IPv6 address consists of 128 bits.');

    PERFORM pg_temp.seed_question(v_quiz_id, 9,
      'Which protocol resolves a known IPv4 address to a physical MAC address on a local Ethernet segment?',
      'hard',
      'RARP', 'ARP', 'BGP', 'NAT',
      1, 'ARP (Address Resolution Protocol) maps a Layer 3 IPv4 address to a Layer 2 MAC address on a LAN.');

    PERFORM pg_temp.seed_question(v_quiz_id, 10,
      'What does TLS (Transport Layer Security) provide for web traffic?',
      'medium',
      'Faster DNS caching',
      'Encryption, data integrity, and server authentication',
      'Automatic load balancing across servers',
      'Static IP assignment for browsers',
      1, 'TLS encrypts data in transit, verifies server identity via certificates, and detects tampering.');
  END IF;
END $$;
