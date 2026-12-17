/*
  Choosing a data structure (2.3.1 / 1.4.2).
  Activity 1: scenario cards (pick the structure, then the best justification).
  Activity 2: "which one is it true for?" tick grids (from Andy's 1.4.2 and 2.3.1c flash cards).
  Activity 3: write a justification, then tick the mark points.
*/
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  var NAMES = {
    array: "Array", record: "Record", tuple: "Tuple", list: "List",
    stack: "Stack", queue: "Queue", linked: "Linked list", bst: "Binary search tree",
    tree: "Tree", graph: "Graph", hash: "Hash table"
  };
  var ORDER = ["array", "record", "tuple", "list", "stack", "queue", "linked", "bst", "tree", "graph", "hash"];
  // What each structure is for: used when a wrong pick has no scenario-specific feedback.
  var DESC = {
    array: "An array has a fixed size and holds items of one data type, reached by index.",
    record: "A record holds the fields of one item, such as one customer's details.",
    tuple: "A tuple holds values that can't be changed while the program runs.",
    list: "A list is a simple collection that can grow and shrink.",
    stack: "A stack gives back the most recent item first (LIFO).",
    queue: "A queue gives back the item that has waited longest (FIFO).",
    linked: "A linked list keeps items in order and lets you add or remove items by changing pointers.",
    bst: "A binary search tree keeps ordered data so it can be searched quickly.",
    tree: "A tree stores a hierarchy with one root and no loops.",
    graph: "A graph stores a network of nodes joined by edges, which can have loops.",
    hash: "A hash table finds an item instantly from a key."
  };

  /* ---------------- Activity 1: scenarios ---------------- */
  var SC = [
    {
      text: "A drawing app has an <strong>undo</strong> button. Each press reverses the user's last action, then the one before that, and so on.",
      answer: "stack", clue: "the <strong>last</strong> action is undone first.",
      whyNot: { queue: "A queue is FIFO: it would undo the user's <em>first</em> action of the session, not the last one." },
      just: [
        { t: "Each action is pushed onto the stack. Undo pops the most recent action, because a stack is LIFO.", k: "best" },
        { t: "A stack is a LIFO data structure with one pointer.", k: "vague" },
        { t: "A stack lets the user choose any earlier action to undo.", k: "wrong", why: "A stack only gives access to the top item. That is exactly why it suits undo: the most recent action is always on top." }
      ],
      bigO: "Push and pop are O(1): undo takes the same time however many actions are stored."
    },
    {
      text: "Students in a school send work to one shared printer. Jobs that arrive while the printer is busy must wait their turn.",
      answer: "queue", clue: "jobs are dealt with <strong>in the order they arrived</strong>.",
      whyNot: { stack: "A stack is LIFO: the newest job would print first, and an early job could wait for ever while new jobs keep arriving." },
      just: [
        { t: "A queue is FIFO, so the job that was sent first is printed first and no job waits for ever.", k: "best" },
        { t: "A queue has a head pointer and a tail pointer.", k: "vague" },
        { t: "A queue prints the smallest job first so everyone gets their work sooner.", k: "wrong", why: "That would be a priority queue. An ordinary queue is strictly first in, first out." }
      ],
      bigO: "Enqueue and dequeue are O(1)."
    },
    {
      text: "A chess program stores the board: 8 rows of 8 squares. Each square holds a code for the piece on it, or a space if it is empty.",
      answer: "array", clue: "the size is <strong>fixed</strong> (8 × 8) and it is a <strong>grid</strong>.",
      whyNot: {
        list: "A list can grow and shrink, but the board never changes size. A 2D array matches the rows and columns directly.",
        graph: "A graph could show which squares are next to each other, but you only need to store what is on each square. A 2D array does that simply."
      },
      just: [
        { t: "A 2D array: the board is always 8 × 8, and a square can be reached directly with its row and column, e.g. board[3,5].", k: "best" },
        { t: "An array stores items of the same data type.", k: "vague" },
        { t: "An array lets the board grow if more squares are needed.", k: "wrong", why: "An array is static: its size is fixed when it is created. That suits a chess board, which never changes size." }
      ],
      bigO: "Any square is reached in O(1) by its indexes."
    },
    {
      text: "A sports club has 40 000 members. At reception, a member's details must appear as soon as their membership number is typed in.",
      answer: "hash", clue: "one item must be found <strong>instantly from a key</strong>.",
      whyNot: {
        bst: "A binary search tree would be quick (O(log n) if balanced), but a hash table goes straight to the member in O(1).",
        linked: "A linked list must be followed from the head, checking each member in turn: up to 40 000 checks (O(n)).",
        array: "Searching an array for the number means checking member after member (O(n)), unless it is sorted and you use a binary search.",
        list: "Searching a list means checking member after member: O(n)."
      },
      just: [
        { t: "The membership number is hashed to give the index, so the program goes straight to that member. The time stays the same however many members join.", k: "best" },
        { t: "A hash table is a fast data structure.", k: "vague" },
        { t: "A hash table keeps the members in membership-number order.", k: "wrong", why: "Hashing scatters items around the table; it doesn't keep them in order. Its strength is direct access from a key." }
      ],
      bigO: "Hash table search is O(1). Collisions can slow it down, and in the worst case it becomes O(n)."
    },
    {
      text: "A sat nav stores towns and the roads between them, with the length of each road. It must find the shortest route.",
      answer: "graph", clue: "places are <strong>connected in a network</strong>, with distances, and roads form loops.",
      whyNot: {
        tree: "A tree can't have cycles and has one root. Roads form loops, and there is no single starting town.",
        bst: "A binary search tree stores ordered values for searching. It can't show which towns are joined by roads."
      },
      just: [
        { t: "A weighted graph: towns are nodes, roads are edges and each weight is the road's length, so Dijkstra's or A* can find the shortest route.", k: "best" },
        { t: "A graph is made of nodes and edges.", k: "vague" },
        { t: "A graph is used because it has a root node at the start of the journey.", k: "wrong", why: "Graphs have no root; trees do. Any town can be the start of a route." }
      ],
      bigO: "Dijkstra's algorithm has to visit the nodes and check their edges, so its time grows with the size of the network."
    },
    {
      text: "A computer stores folders inside folders. Each folder can hold any number of files and other folders, and each item is inside exactly one folder.",
      answer: "tree", clue: "there is a <strong>hierarchy</strong> with one starting point.",
      whyNot: {
        graph: "A graph allows loops and has no root. Folders have one top-level folder and can't contain themselves, which is a tree.",
        bst: "A binary search tree allows at most two children per node and is ordered by value. A folder can hold any number of items."
      },
      just: [
        { t: "A tree: the top folder is the root, each folder is a node with any number of children, and every item has exactly one parent folder.", k: "best" },
        { t: "A tree is a hierarchical data structure.", k: "vague" },
        { t: "A binary tree, because each folder has two children: files and folders.", k: "wrong", why: "A folder can hold any number of items, so this is a multi-branch tree, not a binary tree." }
      ],
      bigO: "Listing everything means visiting every node: O(n)."
    },
    {
      text: "A film streaming app stores the details of one film: its title, the year it was made, its average rating (such as 4.3) and its age certificate.",
      answer: "record", clue: "it is the <strong>details of one thing</strong>, with <strong>different data types</strong>.",
      whyNot: {
        array: "An array holds items of one data type. Here the title is a string, the year an integer and the rating a real.",
        tuple: "A tuple could hold mixed types, but the details are reached by position, not by a name. A record names each field, e.g. film.year, and the rating can be updated."
      },
      just: [
        { t: "A record groups the film's fields under one identifier, and each field can have its own data type: string, integer and real.", k: "best" },
        { t: "A record stores data.", k: "vague" },
        { t: "A record, because it can grow to hold more films.", k: "wrong", why: "A record holds the fields of one item. To store many films you would use an array or list of records." }
      ],
      bigO: "Each field is reached directly by its name."
    },
    {
      text: "A game uses the RGB values of its team colours, such as (255, 128, 0). These must never change while the game is running.",
      answer: "tuple", clue: "the values must <strong>never change</strong>.",
      whyNot: {
        array: "An array is mutable: a bug could change a value by mistake. A tuple is immutable, so it can't be changed while the program runs.",
        list: "A list is mutable and dynamic. A tuple is immutable, which protects the colours from being changed."
      },
      just: [
        { t: "A tuple is immutable, so the team colours can't be changed by mistake while the game runs.", k: "best" },
        { t: "A tuple is an ordered set of values.", k: "vague" },
        { t: "A tuple is used because it can grow if a team adds a new colour.", k: "wrong", why: "A tuple can't be changed at all while the program runs: no adding, removing or editing values." }
      ],
      bigO: "Each value is reached by its index in O(1)."
    },
    {
      text: "A program keeps a class register in alphabetical order. Students join and leave during the year, so names are often added and removed in the middle. The number of students is not known in advance.",
      answer: "linked", clue: "items are <strong>added and removed in the middle</strong> of an ordered collection, and the size isn't known.",
      alsoOk: { list: "A list would work too. A linked list is the answer exam questions usually look for here, because only the pointers change when a name is added." },
      whyNot: {
        array: "An array has a fixed size, and adding a name in the middle means moving every name after it along by one."
      },
      just: [
        { t: "A new name is added by changing pointers, so no other names have to move, and the list can grow as students join.", k: "best" },
        { t: "A linked list is a dynamic data structure made of nodes.", k: "vague" },
        { t: "A linked list lets the program jump straight to the 15th student.", k: "wrong", why: "A linked list has no index: the program must follow the pointers from the head, one node at a time." }
      ],
      bigO: "Finding where to add a name is O(n), but no items are moved. In an array the later items must be shifted along, which is also O(n)."
    },
    {
      text: "A shop stores its products by product code. New products are added every week, in no particular order. Staff must find a product quickly, and must also find every product with a code between two values.",
      answer: "bst", clue: "ordered data must be <strong>searched quickly</strong> while items keep being added, and kept <strong>in order</strong>.",
      whyNot: {
        hash: "A hash table finds one code in O(1), but hashing scatters the codes. It can't find all the codes between two values without checking every one.",
        linked: "A linked list keeps the codes in order, but every search starts at the head and checks code after code: O(n).",
        array: "A sorted array can be binary searched, but every new product means shifting items to make room, and the size is fixed."
      },
      just: [
        { t: "Each comparison goes left or right, ignoring half of what is left, so a search is quick. New codes are added as leaves without moving any others, and the codes stay in order.", k: "best" },
        { t: "A binary search tree has a root, branches and leaf nodes.", k: "vague" },
        { t: "A binary search tree is always O(log n), whatever order the codes are added in.", k: "wrong", why: "Only a balanced tree is O(log n). If the codes are added in order, the tree becomes one long branch and searching is O(n)." }
      ],
      bigO: "Search is O(log n) if the tree is balanced, O(n) in the worst case."
    },
    {
      text: "Keys pressed on a keyboard are stored until the program is ready to read them, so that letters typed quickly are not lost.",
      answer: "queue", clue: "the keys must be read <strong>in the order they were pressed</strong>.",
      whyNot: { stack: "A stack would give back the last key pressed first, so the letters would come out backwards." },
      just: [
        { t: "A queue is FIFO, so the keys are read in the same order they were pressed and the words are not jumbled.", k: "best" },
        { t: "A queue is a first in, first out data structure.", k: "vague" },
        { t: "A queue lets the program read the most recent key first.", k: "wrong", why: "That is a stack (LIFO). A queue gives back the key that has waited longest." }
      ],
      bigO: "Enqueue and dequeue are O(1)."
    },
    {
      text: "A web browser's back button returns to the page the user was on before the current one. Pressing it again goes back another page.",
      answer: "stack", clue: "the <strong>most recent</strong> page comes back first.",
      whyNot: { queue: "A queue would return the first page visited in the session, not the one just before." },
      just: [
        { t: "Each page visited is pushed. Back pops the most recently visited page, because a stack is LIFO.", k: "best" },
        { t: "A stack uses push and pop.", k: "vague" },
        { t: "A stack is used because the browser needs to search the history for a page.", k: "wrong", why: "A stack is not used for searching: only the top item can be reached. That suits back, which only needs the most recent page." }
      ],
      bigO: "Push and pop are O(1)."
    },
    {
      text: "A to-do app holds the user's tasks as text. Tasks are added to the end and ticked off from anywhere. Nobody knows how many tasks there will be.",
      answer: "list", clue: "a simple collection that <strong>grows and shrinks</strong>.",
      alsoOk: { linked: "A linked list would work. A built-in list does the same job with less code, which is all this program needs." },
      whyNot: {
        array: "An array has a fixed size, so the program would have to guess the largest number of tasks.",
        queue: "A queue only removes from the front, but tasks are ticked off from anywhere.",
        stack: "A stack only removes the top item, but tasks are ticked off from anywhere."
      },
      just: [
        { t: "A list is dynamic, so it grows as tasks are added and shrinks as they are ticked off, with no fixed limit.", k: "best" },
        { t: "A list can store strings.", k: "vague" },
        { t: "A list is immutable, so tasks can't be lost.", k: "wrong", why: "A list is mutable: it can be changed while the program runs. Tuples are immutable." }
      ],
      bigO: "Adding to the end is quick; finding a task by its text is O(n)."
    },
    {
      text: "A social network stores which users are friends with each other. If Asha is friends with Ben, Ben is friends with Asha.",
      answer: "graph", clue: "users are <strong>connected in a network</strong>, and friendships can form loops.",
      whyNot: {
        tree: "A tree has one root and no loops. Friendships form loops (Asha, Ben and Cal can all be friends), and nobody is the root.",
        linked: "A linked list joins each item to one next item. A user can have many friends."
      },
      just: [
        { t: "An undirected graph: each user is a node and each friendship is an edge that works both ways, and loops of friends are allowed.", k: "best" },
        { t: "A graph is a collection of nodes.", k: "vague" },
        { t: "A directed graph, because friendship goes from one user to another.", k: "wrong", why: "The scenario says friendship works both ways, so the edges are undirected. A follow on a site where following isn't mutual would be directed." }
      ],
      bigO: "Finding everyone within two steps of a user means a breadth-first traversal, which uses a queue."
    },
    {
      text: "A calculator program checks that the brackets in an expression such as ((3 + 4) × 2) match. Each closing bracket must match the most recent unmatched opening bracket.",
      answer: "stack", clue: "each closing bracket matches the <strong>most recent</strong> opening bracket.",
      whyNot: { queue: "A queue would match a closing bracket with the oldest opening bracket, which is the wrong one when brackets are nested." },
      just: [
        { t: "Each opening bracket is pushed. A closing bracket pops the most recent opening bracket, which is the one it must match (LIFO).", k: "best" },
        { t: "A stack has a top pointer.", k: "vague" },
        { t: "A stack stores the brackets in the order they were typed so they can be read from the start.", k: "wrong", why: "Reading from the start would be a queue. A stack gives the most recent item first." }
      ],
      bigO: "Each bracket is pushed or popped once, so the check is O(n) for n characters."
    },
    {
      text: "An arcade game stores the 10 highest scores. There are always exactly 10, and each one is a whole number.",
      answer: "array", clue: "the size is <strong>fixed</strong> and every item is the <strong>same data type</strong>.",
      whyNot: {
        list: "A list would work, but there are always exactly 10 scores, so a fixed-size array is enough and uses a set amount of memory.",
        linked: "A linked list is useful when the size changes. Here it never does, and each node would waste memory on a pointer.",
        stack: "A new high score can belong anywhere in the table, not just on top."
      },
      just: [
        { t: "A static array of 10 integers: the number of scores never changes, and any position can be reached directly by its index.", k: "best" },
        { t: "An array is a data structure with an index.", k: "vague" },
        { t: "An array, because it can grow if more players set high scores.", k: "wrong", why: "An array is static: its size is fixed. That is fine here because there are always 10 scores." }
      ],
      bigO: "Any score is reached in O(1) by its index."
    },
    {
      text: "A company's organisation chart shows each employee and their manager. Every employee has one manager, except the managing director at the top.",
      answer: "tree", clue: "there is a <strong>hierarchy</strong> with one person at the top.",
      whyNot: {
        graph: "A tree is a type of graph, but this has a root (the managing director) and no loops, so a tree describes it exactly.",
        bst: "A binary search tree allows at most two children and orders them by value. A manager can manage any number of employees."
      },
      just: [
        { t: "A tree: the managing director is the root, each manager is a parent node, and each employee has exactly one parent.", k: "best" },
        { t: "A tree has parent nodes and child nodes.", k: "vague" },
        { t: "A tree, because employees can report to several managers in a loop.", k: "wrong", why: "Trees can't have cycles, and each node has one parent. Loops would need a graph." }
      ],
      bigO: "Finding everyone under one manager means traversing that subtree."
    }
  ];

  var host = $("scenarios");
  var order = SC.map(function (s, i) { return i; });
  var results = []; // per position: { pick, ok, justOk }
  var pos = 0;

  function bar() {
    var b = el("div", "sc-top");
    var dots = el("ol", "sc-dots");
    dots.setAttribute("aria-label", "Scenarios");
    order.forEach(function (idx, p) {
      var li = el("li");
      var btn = el("button", "sc-dot", String(p + 1));
      btn.type = "button";
      var r = results[p];
      if (r) btn.classList.add(r.ok ? "right" : "wrong");
      if (p === pos) { btn.classList.add("on"); btn.setAttribute("aria-current", "step"); }
      btn.setAttribute("aria-label", "Scenario " + (p + 1) + (r ? (r.ok ? ", right" : ", wrong") : ""));
      btn.addEventListener("click", function () { pos = p; render(); });
      li.appendChild(btn);
      dots.appendChild(li);
    });
    b.appendChild(dots);
    var done = results.filter(Boolean);
    var score = el("p", "sc-score", "Structures right: <strong>" + done.filter(function (r) { return r.ok; }).length + " / " + done.length + "</strong> · Best justification first time: <strong>" + done.filter(function (r) { return r.justOk; }).length + "</strong>");
    score.setAttribute("aria-live", "polite");
    b.appendChild(score);
    return b;
  }

  function render() {
    host.innerHTML = "";
    host.appendChild(bar());
    var s = SC[order[pos]], r = results[pos];
    var card = el("div", "sc-card");
    card.appendChild(el("p", "sc-n", "Scenario " + (pos + 1) + " of " + order.length));
    card.appendChild(el("p", "sc-text", s.text));
    card.appendChild(el("p", "sc-step", "1. Which data structure is the best choice?"));
    var grid = el("div", "sc-opts");
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", "Data structures");
    ORDER.forEach(function (k) {
      var b = el("button", "sc-opt", NAMES[k]);
      b.type = "button";
      if (r) {
        b.disabled = true;
        if (k === s.answer) b.classList.add("right");
        else if (k === r.pick) b.classList.add(s.alsoOk && s.alsoOk[k] ? "close" : "wrong");
      }
      b.addEventListener("click", function () { pick(k); });
      grid.appendChild(b);
    });
    card.appendChild(grid);

    if (r) {
      var fb = el("div", "sc-fb " + (r.ok ? "right" : (r.close ? "close" : "wrong")));
      var html;
      if (r.pick === s.answer) html = "<strong>Yes: " + NAMES[s.answer].toLowerCase() + ".</strong> The clue: " + s.clue;
      else if (r.close) html = "<strong>That works, but the best answer is " + NAMES[s.answer].toLowerCase() + ".</strong> " + s.alsoOk[r.pick];
      else html = "<strong>Not the best choice: the answer is " + NAMES[s.answer].toLowerCase() + ".</strong> " +
        ((s.whyNot && s.whyNot[r.pick]) || (DESC[r.pick] + " That isn't what this program needs.")) + " The clue: " + s.clue;
      fb.innerHTML = html;
      fb.setAttribute("aria-live", "polite");
      card.appendChild(fb);

      card.appendChild(el("p", "sc-step", "2. Which justification would earn the most marks?"));
      var jl = el("div", "sc-just");
      if (!r.justOrder) r.justOrder = shuffle(s.just.map(function (j, i) { return i; }));
      r.justOrder.forEach(function (ji) {
        var j = s.just[ji];
        var b = el("button", "sc-j", j.t);
        b.type = "button";
        if (r.justPicked) {
          b.disabled = true;
          if (j.k === "best") b.classList.add("right");
          else if (r.justTried.indexOf(ji) !== -1) b.classList.add(j.k === "vague" ? "close" : "wrong");
        } else if (r.justTried && r.justTried.indexOf(ji) !== -1) {
          b.disabled = true;
          b.classList.add(j.k === "vague" ? "close" : "wrong");
        }
        b.addEventListener("click", function () { pickJust(ji); });
        jl.appendChild(b);
        if (r.justTried && r.justTried.indexOf(ji) !== -1) {
          var why = j.k === "best" ? "<strong>Best answer.</strong> It says what the structure does <em>and</em> links it to this scenario." :
            j.k === "vague" ? "<strong>True, but not enough.</strong> It is a fact about the structure, but it doesn't say why that suits <em>this</em> program." :
              "<strong>Not true.</strong> " + j.why;
          jl.appendChild(el("p", "sc-jfb " + (j.k === "best" ? "right" : j.k === "vague" ? "close" : "wrong"), why));
        }
      });
      card.appendChild(jl);
      if (r.justPicked) card.appendChild(el("p", "sc-big", "<strong>Big-O:</strong> " + s.bigO));
    }

    var nav = el("div", "ws-buttons sc-nav");
    var back = el("button", "btn small", "◀ Previous"); back.type = "button"; back.disabled = pos === 0;
    back.addEventListener("click", function () { pos--; render(); });
    var next = el("button", "btn small", "Next ▶"); next.type = "button"; next.disabled = pos === order.length - 1;
    next.addEventListener("click", function () { pos++; render(); });
    var again = el("button", "btn small", "Shuffle and start again"); again.type = "button";
    again.addEventListener("click", function () { order = shuffle(order); results = []; pos = 0; render(); });
    nav.appendChild(back); nav.appendChild(next); nav.appendChild(again);
    card.appendChild(nav);
    host.appendChild(card);
  }

  function pick(k) {
    var s = SC[order[pos]];
    results[pos] = { pick: k, ok: k === s.answer, close: !!(s.alsoOk && s.alsoOk[k]), justTried: [] };
    render();
  }
  function pickJust(ji) {
    var s = SC[order[pos]], r = results[pos];
    if (r.justTried.indexOf(ji) === -1) r.justTried.push(ji);
    if (s.just[ji].k === "best") { r.justPicked = true; r.justOk = r.justTried.length === 1; }
    render();
  }
  render();

  /* ---------------- Activity 2: compare grids ---------------- */
  var CMP = [
    {
      name: "Array, list, tuple or record?",
      cols: ["Array", "List", "Tuple", "Record"],
      rows: [
        ["Items are ordered and reached by an index", [0, 1, 2]],
        ["Can store a mix of data types", [1, 2, 3]],
        ["Is immutable: can't be changed while the program runs", [2]],
        ["Is dynamic: can grow while the program runs", [1]],
        ["Stores many values under one identifier", [0, 1, 2, 3]],
        ["Each value is reached by a field name", [3]]
      ],
      note: "These match flash cards 1 to 6 in the 1.4.2 deck."
    },
    {
      name: "Array or linked list?",
      cols: ["Array", "Linked list"],
      rows: [
        ["Has a fixed size, set when it is created", [0]],
        ["Can grow and shrink while the program runs", [1]],
        ["Any item can be reached directly by its index", [0]],
        ["Each item stores a pointer to the next item", [1]],
        ["Items are stored next to each other in memory (contiguous)", [0]],
        ["Adding an item in the middle means moving the items after it", [0]],
        ["Searching for a value can take O(n)", [0, 1]]
      ],
      note: "Static versus dynamic is in flash card 32 of the 1.4.2 deck."
    },
    {
      name: "Tree or graph?",
      cols: ["Tree", "Graph"],
      rows: [
        ["Has a root node", [0]],
        ["Can contain cycles (loops)", [1]],
        ["Has a hierarchy of parents and children", [0]],
        ["Edges can be directed (one way only)", [1]],
        ["Made of nodes joined by edges", [0, 1]],
        ["Can be traversed breadth-first or depth-first", [0, 1]],
        ["Some nodes can be unconnected to the rest", [1]]
      ],
      note: "These match flash card 22 in the 2.3.1c deck and card 29 in the 1.4.2 deck."
    },
    {
      name: "Which is fastest to search?",
      cols: ["Hash table", "Binary search tree", "Linked list"],
      rows: [
        ["Finds an item in O(1), however many items there are", [0]],
        ["Finds an item in O(log n) when it is balanced", [1]],
        ["A search starts at the head and follows each pointer in turn", [2]],
        ["Uses a hash function to work out where an item is stored", [0]],
        ["Each comparison rules out about half of the items left (if balanced)", [1]],
        ["Two keys can end up at the same place (a collision)", [0]],
        ["The search takes longer as more items are added", [1, 2]]
      ],
      note: "These match flash cards 21, 25 and 27 in the 1.4.2 deck."
    }
  ];
  var cmpHost = $("cmp"), cmpPick = $("cmp-picker"), cmpOn = 0;
  CMP.forEach(function (c, i) {
    var b = el("button", "btn small", c.name); b.type = "button";
    b.addEventListener("click", function () { cmpOn = i; drawCmp(); });
    cmpPick.appendChild(b);
  });
  function drawCmp() {
    Array.prototype.forEach.call(cmpPick.children, function (b, i) { b.classList.toggle("on", i === cmpOn); b.setAttribute("aria-pressed", i === cmpOn ? "true" : "false"); });
    var c = CMP[cmpOn];
    cmpHost.innerHTML = "";
    var t = el("table", "trace tick-grid");
    var cg = "<colgroup><col class=\"tg-st\">" + c.cols.map(function () { return "<col class=\"tg-opt\">"; }).join("") + "</colgroup>";
    t.innerHTML = cg + "<thead><tr><th scope=\"col\">Statement</th>" + c.cols.map(function (h) { return "<th scope=\"col\">" + h + "</th>"; }).join("") + "</tr></thead>";
    var tb = el("tbody");
    c.rows.forEach(function (row, ri) {
      var tr = el("tr");
      tr.innerHTML = "<th scope=\"row\">" + row[0] + "</th>" + c.cols.map(function (h, ci) {
        return "<td><input type=\"checkbox\" data-r=\"" + ri + "\" data-c=\"" + ci + "\" aria-label=\"" + h + "\"></td>";
      }).join("");
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    cmpHost.appendChild(t);
    var btns = el("div", "ws-buttons");
    var chk = el("button", "btn small", "Check"); chk.type = "button";
    var clr = el("button", "btn small", "Clear"); clr.type = "button";
    var show = el("button", "btn small", "Show answers"); show.type = "button";
    var res = el("span", "ws-result"); res.setAttribute("aria-live", "polite");
    btns.appendChild(chk); btns.appendChild(clr); btns.appendChild(show); btns.appendChild(res);
    cmpHost.appendChild(btns);
    cmpHost.appendChild(el("p", "ms-note", c.note));
    function boxes(ri) { return tb.querySelectorAll("input[data-r=\"" + ri + "\"]"); }
    chk.addEventListener("click", function () {
      var right = 0;
      c.rows.forEach(function (row, ri) {
        var ok = true;
        Array.prototype.forEach.call(boxes(ri), function (b, ci) { if (b.checked !== (row[1].indexOf(ci) !== -1)) ok = false; });
        tb.children[ri].className = ok ? "right" : "wrong";
        if (ok) right++;
      });
      res.textContent = right + " of " + c.rows.length + " rows right" + (right === c.rows.length ? ". Well done!" : ".");
    });
    clr.addEventListener("click", function () {
      Array.prototype.forEach.call(tb.querySelectorAll("input"), function (b) { b.checked = false; });
      Array.prototype.forEach.call(tb.children, function (tr) { tr.className = ""; });
      res.textContent = "";
    });
    show.addEventListener("click", function () {
      c.rows.forEach(function (row, ri) {
        Array.prototype.forEach.call(boxes(ri), function (b, ci) { b.checked = row[1].indexOf(ci) !== -1; });
        tb.children[ri].className = "";
      });
      res.textContent = "Answers shown.";
    });
  }
  drawCmp();

  /* ---------------- Activity 3: write the justification ---------------- */
  var WR = [
    {
      q: "A supermarket's self-checkout scans a barcode and must show the product's name and price straight away. The shop sells 30 000 products. State a suitable data structure and justify your choice.",
      marks: 4,
      points: [
        "A hash table",
        "The barcode is put through a hash function to give the index where the product is stored",
        "The program goes straight to the product without checking any others",
        "The time to find a product stays the same however many products there are (O(1)), so customers don't wait"
      ],
      model: "I would use a hash table. The barcode is hashed to give the index where the product is stored, so the program goes straight to it without checking other products. The time stays the same (O(1)) however many products the shop sells, so each item scans instantly. A linked list would have to check products one by one, up to 30 000 times."
    },
    {
      q: "A coach company has a waiting list for a sold-out trip. When a seat becomes free, it is offered to the person who joined the waiting list first. State a suitable data structure and justify your choice.",
      marks: 3,
      points: [
        "A queue",
        "A queue is FIFO: first in, first out",
        "The person who joined the waiting list first is offered the seat first, so it is fair",
        "New people are added (enqueued) at the tail; a free seat is offered by dequeuing from the head"
      ],
      model: "I would use a queue. A queue is first in, first out, so the person who joined the waiting list first is at the head and is offered the next free seat. New people are enqueued at the tail, so everyone is offered a seat in the order they joined."
    },
    {
      q: "A school's network stores folders inside folders. Each folder can contain any number of files and other folders. State a suitable data structure and justify your choice.",
      marks: 3,
      points: [
        "A (multi-branch) tree",
        "The top-level folder is the root node",
        "Each folder is a node that can have any number of children (files and folders)",
        "Each file or folder has exactly one parent folder / it is a hierarchy",
        "There are no cycles: a folder can't be inside itself",
        "Files (and empty folders) are leaf nodes"
      ],
      model: "I would use a tree. The top-level folder is the root, and each folder is a node that can have any number of children, so a folder can hold many files and subfolders. Each item has exactly one parent folder, which gives the hierarchy, and there are no loops. Files are the leaf nodes."
    }
  ];
  var wHost = $("write");
  WR.forEach(function (w, wi) {
    var box = el("div", "wr-item");
    box.appendChild(el("p", "wr-q", "<strong>" + (wi + 1) + ".</strong> " + w.q + " <span class=\"marks\">[" + w.marks + "]</span>"));
    var lab = el("label", "visually-hidden", "Your answer to question " + (wi + 1));
    lab.setAttribute("for", "wr-" + wi);
    box.appendChild(lab);
    var ta = el("textarea", "wr-ta");
    ta.id = "wr-" + wi; ta.rows = 4;
    box.appendChild(ta);
    var d = el("details", "wr-ms");
    d.appendChild(el("summary", null, "Mark points: tick the ones you gave"));
    var ul = el("ul", "wr-ticks");
    var score = el("p", "ws-result");
    w.points.forEach(function (p, pi) {
      var li = el("li");
      li.innerHTML = "<label><input type=\"checkbox\"> " + p + "</label>";
      ul.appendChild(li);
    });
    ul.addEventListener("change", function () {
      var n = ul.querySelectorAll("input:checked").length;
      score.textContent = "Your mark: " + Math.min(n, w.marks) + " / " + w.marks;
    });
    d.appendChild(el("p", "ms-rule", "1 mark per point, to a maximum of " + w.marks + "."));
    d.appendChild(ul);
    d.appendChild(score);
    d.appendChild(el("p", "wr-model", "<strong>A full answer:</strong> " + w.model));
    box.appendChild(d);
    wHost.appendChild(box);
  });
})();
