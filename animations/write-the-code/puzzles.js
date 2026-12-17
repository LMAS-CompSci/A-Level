/*
  Write the code: puzzle data. The code matches the animation pages exactly,
  so students practise the versions they have watched.

  In each code line:
    {{answer|other accepted answer}}   a gap at levels 1 and 2
    {{2:answer}}                       a gap at level 2 only
    a line starting with @             is blanked out as a whole line at level 3
    " ## text"                         at the end: the hint for that line
    " || other whole line"             before the hint: another accepted whole line (level 3)
  Gap alternatives are combined automatically for level 3.
*/
window.WRITE_CODE = [
  {
    id: "push-free", group: "Stacks", title: "push", sub: "top points to the next free space",
    anim: "../stack/", flash: "2.3.1c",
    intro: "The stack is stored in the array <code>stack</code>, which has <code>max</code> spaces. <code>top</code> starts at 0 and points to the <strong>next free space</strong>.",
    code: [
      "function push(value)",
      "@    if top == {{max}} then ## The stack is full when top has reached max, the size of the array.",
      "        print(\"Stack is full\")",
      "        return {{2:false}} ## The push did not work.",
      "    else",
      "@        stack[{{top}}] = value ## top points to the next free space, so the new item goes there.",
      "@        top = {{top + 1}} ## Move top up by one, to the new next free space.",
      "        return {{2:true}} ## The push worked.",
      "    endif",
      "endfunction"
    ],
    steps: ["Check if the stack is full. If it is, output an error message (and return false).", "Otherwise, add the item at the index top points to.", "Increment the top pointer by one."],
    marks: ["Checks whether the stack is full (top == max)", "If it is full, outputs an error message / returns false", "Otherwise, stores value in stack[top]", "Then increments top by 1", "Returns true if the push worked"],
    bigO: "O(1): push takes the same number of steps however many items are in the stack."
  },
  {
    id: "pop-free", group: "Stacks", title: "pop", sub: "top points to the next free space",
    anim: "../stack/", flash: "2.3.1c",
    intro: "<code>top</code> starts at 0 and points to the <strong>next free space</strong>, so the top item is at <code>top-1</code>.",
    code: [
      "function pop()",
      "@    if top == {{0}} then ## top points to the next free space. What is it when nothing has been pushed?",
      "        print(\"Stack is Empty\")",
      "        return {{2:false}}",
      "    else",
      "@        value = stack[{{top-1}}] ## The top item is one below the next free space.",
      "@        top = {{top - 1}} ## Move top down by one. The item stays in the array: only the pointer changes.",
      "        return {{2:value}} ## Return the item that was popped.",
      "    endif",
      "endfunction"
    ],
    steps: ["Check if the stack is empty. If it is, output an error message (and return false).", "Otherwise, take the item just below the top pointer.", "Decrement the top pointer by one.", "Return the item."],
    marks: ["Checks whether the stack is empty (top == 0)", "If it is empty, outputs an error message / returns false", "Otherwise, reads the item at stack[top-1]", "Decrements top by 1", "Returns the item"],
    bigO: "O(1): pop never needs to search or move other items."
  },
  {
    id: "peek-free", group: "Stacks", title: "peek", sub: "top points to the next free space",
    anim: "../stack/", flash: "2.3.1c",
    intro: "Peek returns the top item <strong>without removing it</strong>, so <code>top</code> does not change.",
    code: [
      "function peek()",
      "@    if top == {{0}} then ## Check for an empty stack first, as pop does.",
      "        print({{2:\"Stack is Empty\"}})",
      "        return false",
      "    else",
      "@        return {{stack[top-1]}} ## Return the top item. Do not change top.",
      "    endif",
      "endfunction"
    ],
    steps: ["Check if the stack is empty. If it is, output an error message.", "Otherwise, return the item just below the top pointer.", "Do not change the top pointer."],
    marks: ["Checks whether the stack is empty (top == 0)", "If it is empty, outputs an error message / returns false", "Otherwise, returns stack[top-1]", "Does not change top"],
    bigO: "O(1)."
  },
  {
    id: "push-item", group: "Stacks", title: "push", sub: "top points to the top item",
    anim: "../stack/", flash: "1.4.2",
    intro: "This time <code>top</code> starts at <strong>&minus;1</strong> and points to the <strong>top item</strong>. Compare it with the other version: two lines swap places.",
    code: [
      "function push(value)",
      "@    if top == {{max - 1}} then ## top points to the top item. The last index of an array with max spaces is max - 1.",
      "        print(\"Stack is full\")",
      "        return false",
      "    else",
      "@        top = {{top + 1}} ## Move top up first, to the free space above the top item...",
      "@        stack[{{top}}] = value ## ...then store the item where top now points.",
      "        return {{2:true}}",
      "    endif",
      "endfunction"
    ],
    steps: ["Check if the stack is full. If it is, output an error message.", "Increment the top pointer by one.", "Add the item at the index top now points to."],
    marks: ["Checks whether the stack is full (top == max - 1)", "If it is full, outputs an error message / returns false", "Otherwise, increments top by 1", "Then stores value in stack[top]", "Returns true if the push worked"],
    bigO: "O(1)."
  },
  {
    id: "pop-item", group: "Stacks", title: "pop", sub: "top points to the top item",
    anim: "../stack/", flash: "1.4.2",
    intro: "<code>top</code> starts at <strong>&minus;1</strong> and points to the <strong>top item</strong>.",
    code: [
      "function pop()",
      "@    if top == {{-1}} then ## top points to the top item. What is it when there are no items?",
      "        print(\"Stack is Empty\")",
      "        return {{2:false}}",
      "    else",
      "@        value = stack[{{top}}] ## top points straight at the top item.",
      "@        top = {{top - 1}}",
      "        return {{2:value}}",
      "    endif",
      "endfunction"
    ],
    steps: ["Check if the stack is empty. If it is, output an error message.", "Otherwise, take the item at the top pointer.", "Decrement the top pointer by one.", "Return the item."],
    marks: ["Checks whether the stack is empty (top == -1)", "If it is empty, outputs an error message / returns false", "Otherwise, reads the item at stack[top]", "Decrements top by 1", "Returns the item"],
    bigO: "O(1)."
  },
  {
    id: "enqueue-free", group: "Queues", title: "enqueue", sub: "tail points to the next free space",
    anim: "../queue/", flash: "2.3.1c",
    intro: "A linear queue is stored in the array <code>queue</code> with <code>max</code> spaces. <code>head</code> and <code>tail</code> both start at 0. <code>tail</code> points to the <strong>next free space</strong>.",
    code: [
      "function enqueue(value)",
      "@    if tail == {{max}} then ## The queue is full when tail has reached the end of the array.",
      "        print(\"Queue is full\")",
      "        return {{2:false}}",
      "    else",
      "@        queue[{{tail}}] = value ## New items join at the back: the next free space.",
      "@        tail = {{tail + 1}}",
      "        return {{2:true}}",
      "    endif",
      "endfunction"
    ],
    steps: ["Check if the queue is full. If it is, output an error message.", "If not full, add the item at the tail index.", "Then increment the tail pointer by 1."],
    marks: ["Checks whether the queue is full (tail == max)", "If it is full, outputs an error message / returns false", "Otherwise, stores value in queue[tail]", "Then increments tail by 1", "Returns true if it worked"],
    bigO: "O(1): items join at the tail, so nothing else moves."
  },
  {
    id: "dequeue-free", group: "Queues", title: "dequeue", sub: "tail points to the next free space",
    anim: "../queue/", flash: "2.3.1c",
    intro: "<code>head</code> points to the <strong>first item</strong>; <code>tail</code> points to the <strong>next free space</strong>.",
    code: [
      "function dequeue()",
      "@    if {{head == tail|tail == head}} then ## When head catches up with tail, there is nothing between them. || if tail == head then",
      "        print(\"Queue is Empty\")",
      "        return {{2:false}}",
      "    else",
      "@        value = queue[{{head}}] ## Items leave from the front.",
      "@        head = {{head + 1}} ## Move head along. The other items do not move.",
      "        return {{2:value}}",
      "    endif",
      "endfunction"
    ],
    steps: ["Check if the queue is empty. If it is, output an error message.", "If not empty, take the item at the head pointer.", "Increment the head pointer by 1.", "Return the item."],
    marks: ["Checks whether the queue is empty (head == tail)", "If it is empty, outputs an error message / returns false", "Otherwise, reads the item at queue[head]", "Increments head by 1", "Returns the item"],
    bigO: "O(1): only head changes. The items in the queue do not shuffle forward."
  },
  {
    id: "enqueue-item", group: "Queues", title: "enqueue", sub: "tail points to the last item",
    anim: "../queue/", flash: "1.4.2",
    intro: "This time <code>head</code> starts at 0 and <code>tail</code> starts at <strong>&minus;1</strong>, pointing to the <strong>last item</strong>.",
    code: [
      "function enqueue(value)",
      "@    if tail == {{max - 1}} then ## tail points to the last item. The last index is max - 1.",
      "        print(\"Queue is full\")",
      "        return false",
      "    else",
      "@        tail = {{tail + 1}} ## Move tail on first...",
      "@        queue[{{tail}}] = value ## ...then store the item where tail now points.",
      "        return {{2:true}}",
      "    endif",
      "endfunction"
    ],
    steps: ["Check if the queue is full. If it is, output an error message.", "Increment the tail pointer by 1.", "Add the item at the index tail now points to."],
    marks: ["Checks whether the queue is full (tail == max - 1)", "If it is full, outputs an error message / returns false", "Otherwise, increments tail by 1", "Then stores value in queue[tail]", "Returns true if it worked"],
    bigO: "O(1)."
  },
  {
    id: "dequeue-item", group: "Queues", title: "dequeue", sub: "tail points to the last item",
    anim: "../queue/", flash: "1.4.2",
    intro: "<code>head</code> points to the first item and <code>tail</code> to the <strong>last item</strong>. When the last item is removed, head moves past tail.",
    code: [
      "function dequeue()",
      "@    if {{head > tail|tail < head}} then ## The queue is empty when head has moved past tail.",
      "        print(\"Queue is Empty\")",
      "        return {{2:false}}",
      "    else",
      "@        value = queue[{{head}}]",
      "@        head = {{head + 1}}",
      "        return {{2:value}}",
      "    endif",
      "endfunction"
    ],
    steps: ["Check if the queue is empty. If it is, output an error message.", "If not empty, take the item at the head pointer.", "Increment the head pointer by 1.", "Return the item."],
    marks: ["Checks whether the queue is empty (head > tail)", "If it is empty, outputs an error message / returns false", "Otherwise, reads the item at queue[head]", "Increments head by 1", "Returns the item"],
    bigO: "O(1)."
  },
  {
    id: "ll-output", group: "Linked lists", title: "outputList (traverse)", sub: "arrays data and pointer, null is \u22121",
    anim: "../linked-list/", flash: "2.3.1c",
    intro: "The list is stored in two arrays: <code>data[]</code> and <code>pointer[]</code>. <code>headPointer</code> holds the index of the first node, and &minus;1 is the null pointer.",
    code: [
      "procedure outputList()",
      "@    current = {{headPointer}} ## Start at the first node.",
      "@    while current {{!= -1}} ## Keep going until current is the null pointer, -1.",
      "@        print({{data[current]}}) ## Output the data in this node.",
      "@        current = {{pointer[current]}} ## Follow the pointer to the next node.",
      "    {{2:endwhile}}",
      "endprocedure"
    ],
    steps: ["Start at the node the head pointer points to.", "Output the data in that node.", "Follow its pointer to the next node.", "Repeat until the pointer is null (\u22121)."],
    marks: ["Sets current to headPointer", "Loops while current is not null (-1)", "Outputs data[current]", "Moves on with current = pointer[current]"],
    bigO: "O(n): every node is visited once."
  },
  {
    id: "ll-search", group: "Linked lists", title: "searchList", sub: "arrays data and pointer, null is \u22121",
    anim: "../linked-list/", flash: "2.3.1c",
    intro: "Return the index of the node that holds <code>item</code>, or &minus;1 if it is not in the list.",
    code: [
      "function searchList(item)",
      "@    current = {{headPointer}}",
      "    while current != {{-1}}",
      "@        if {{data[current] == item|item == data[current]}} then ## Is this the node we want?",
      "@            return {{current}} ## Return where it is: its index.",
      "        endif",
      "@        current = {{pointer[current]}} ## Not found yet: follow the pointer.",
      "    endwhile",
      "    return {{2:-1}} ## Reached the end without finding it.",
      "endfunction"
    ],
    steps: ["Start at the node the head pointer points to.", "If its data is the item, return its index.", "Otherwise, follow its pointer to the next node.", "If the null pointer is reached, the item is not in the list."],
    marks: ["Sets current to headPointer", "Loops until current is null (-1)", "Compares data[current] with item", "Returns current (the index) when found", "Moves on with current = pointer[current]", "Returns -1 / not found after the loop"],
    bigO: "O(n): a linked list can't be binary searched, because there is no way to jump to the middle node."
  },
  {
    id: "ll-head", group: "Linked lists", title: "addAtHead", sub: "uses the free list",
    anim: "../linked-list/", flash: "2.3.1c",
    intro: "Add <code>item</code> at the <strong>front</strong> of the list. Spare nodes are kept in a free list that starts at <code>freeListPointer</code>.",
    code: [
      "function addAtHead(item)",
      "@    if freeListPointer == {{-1}} then ## The free list is empty: there are no spare nodes.",
      "        print(\"List is full\")",
      "        return false",
      "    endif",
      "@    newNode = {{freeListPointer}} ## Take the first free node.",
      "@    freeListPointer = {{pointer[newNode]}} ## The free list now starts at the next free node.",
      "@    data[newNode] = {{item}}",
      "@    pointer[newNode] = {{headPointer}} ## The new node points to the old first node.",
      "@    headPointer = {{newNode}} ## The head now points to the new node.",
      "    return {{2:true}}",
      "endfunction"
    ],
    steps: ["Check there is a free node. If not, output an error message.", "Take the first node from the free list and move the free list pointer on.", "Store the item in the new node.", "Point the new node at the old first node.", "Point the head pointer at the new node."],
    marks: ["Checks the free list is not empty (freeListPointer == -1)", "Takes the node at freeListPointer for the new item", "Moves freeListPointer to the next free node", "Stores the item in the new node", "Sets the new node's pointer to the old headPointer", "Sets headPointer to the new node"],
    bigO: "O(1): adding at the head needs no search."
  },
  {
    id: "ll-add", group: "Linked lists", title: "addItem (in order)", sub: "uses the free list",
    anim: "../linked-list/", flash: "2.3.1c",
    intro: "Add <code>item</code> in the right place so the list stays in order. <code>previous</code> follows one node behind <code>current</code>.",
    code: [
      "function addItem(item)",
      "    if freeListPointer == {{2:-1}} then",
      "        print(\"List is full\")",
      "        return false",
      "    endif",
      "    newNode = {{2:freeListPointer}}",
      "    freeListPointer = {{2:pointer[newNode]}}",
      "    data[newNode] = item",
      "    previous = {{-1}} ## No node before the first one yet.",
      "    current = {{headPointer}}",
      "@    while current != -1 AND {{data[current] < item}} ## Keep moving while the current item comes before the new one.",
      "@        previous = {{current}} ## previous catches up with current...",
      "@        current = {{pointer[current]}} ## ...then current moves on.",
      "    endwhile",
      "@    pointer[newNode] = {{current}} ## The new node points to the node that comes after it.",
      "    if previous == -1 then",
      "@        headPointer = {{newNode}} ## Adding at the front: the head points to the new node.",
      "    else",
      "@        pointer[previous] = {{newNode}} ## The node before now points to the new node.",
      "    endif",
      "    return true",
      "endfunction"
    ],
    steps: ["Check there is a free node, and take it from the free list.", "Store the item in the new node.", "Start at the head and follow the pointers until you reach a node that comes after the new item (or the end).", "Point the new node at that node.", "Point the node before (or the head pointer) at the new node."],
    marks: ["Checks there is a free node / the list is not full", "Takes a node from the free list and updates freeListPointer", "Stores the item in the new node", "Follows pointers from the head to find the correct position", "Keeps track of the previous node", "Sets the new node's pointer to the next node", "Updates headPointer if adding at the front, otherwise the previous node's pointer"],
    bigO: "O(n) to find the place, but no items move: only two pointers change."
  },
  {
    id: "ll-remove", group: "Linked lists", title: "removeItem", sub: "uses the free list",
    anim: "../linked-list/", flash: "2.3.1c",
    intro: "Remove <code>item</code> from the list and put its node back at the <strong>front of the free list</strong>.",
    code: [
      "function removeItem(item)",
      "    previous = {{2:-1}}",
      "    current = {{2:headPointer}}",
      "@    while current != -1 AND {{data[current] != item}} ## Keep going until the item is found or the list ends.",
      "        previous = current",
      "@        current = {{pointer[current]}}",
      "    endwhile",
      "    if current == -1 then",
      "        print(\"Item not found\")",
      "        return false",
      "    endif",
      "    if previous == -1 then",
      "@        headPointer = {{pointer[current]}} ## Removing the first node: the head skips over it.",
      "    else",
      "@        pointer[previous] = {{pointer[current]}} ## The node before skips over the removed node.",
      "    endif",
      "@    pointer[current] = {{freeListPointer}} ## The removed node points to the old first free node...",
      "@    freeListPointer = {{current}} ## ...and becomes the front of the free list.",
      "    return true",
      "endfunction"
    ],
    steps: ["Start at the head and follow the pointers to find the item, keeping track of the node before it.", "If the null pointer is reached, the item is not in the list.", "Make the node before (or the head pointer) point to the node after the item.", "Add the removed node to the free list."],
    marks: ["Follows pointers from the head to find the item", "Keeps track of the previous node", "Outputs an error / returns false if the item is not found", "Updates headPointer if the item is the first node", "Otherwise sets the previous node's pointer to the removed node's pointer", "Returns the removed node to the free list"],
    bigO: "O(n) to find the item. Removing it only changes pointers: nothing is deleted or moved."
  },
  {
    id: "bst-search", group: "Binary search trees", title: "search (recursive)", sub: "node.left() and node.right()",
    anim: "../binary-search-tree/", flash: "1.4.2",
    intro: "Return <code>true</code> if <code>target</code> is in the tree. The first call is <code>search(root, target)</code>.",
    code: [
      "function search(node, target)",
      "@    if node == {{null}} then ## Fell off the bottom of the tree: it isn't there.",
      "        return {{2:false}}",
      "    endif",
      "    value = getData(node)",
      "@    if value == {{target}} then",
      "        return {{2:true}}",
      "@    elseif value {{>}} target then ## If this node's value is bigger, the target must be in the left subtree.",
      "@        return search({{node.left()}}, target)",
      "    else",
      "@        return search({{node.right()}}, target)",
      "    endif",
      "endfunction"
    ],
    steps: ["Start at the root node.", "If the node is the search item, it is found.", "If the search item is less than the node, go left.", "If the search item is greater than the node, go right.", "Repeat until found, or a null (empty) branch is reached."],
    marks: ["Base case: returns false if the node is null", "Returns true if the node's value is the target", "Recursive call on the left child if the target is smaller", "Recursive call on the right child if the target is bigger", "Returns the result of the recursive call"],
    bigO: "O(log n) if the tree is balanced: each step ignores half of what is left. O(n) if it is one long branch."
  },
  {
    id: "bst-add", group: "Binary search trees", title: "addNode", sub: "node.left() and node.right()",
    anim: "../binary-search-tree/", flash: "2.3.1c",
    intro: "Add <code>newValue</code> as a new leaf in the right place. <code>placed</code> stops the loop once it has been added.",
    code: [
      "procedure addNode(newValue)",
      "    newNode = new Node(newValue)",
      "@    if root == {{null}} then ## An empty tree: the new node becomes the root.",
      "@        root = {{newNode}}",
      "    else",
      "@        current = {{root}} ## Start at the root.",
      "        placed = false",
      "        while placed == {{2:false}}",
      "@            if newValue {{<}} getData(current) then ## Smaller values go left.",
      "@                if {{current.left()}} == null then ## Is there an empty space on the left?",
      "@                    current.setLeft({{newNode}})",
      "                    placed = {{2:true}}",
      "                else",
      "@                    current = {{current.left()}} ## Not empty: move down to the left.",
      "                endif",
      "            else",
      "@                if {{current.right()}} == null then",
      "@                    current.setRight({{newNode}})",
      "                    placed = true",
      "                else",
      "@                    current = {{current.right()}}",
      "                endif",
      "            endif",
      "        endwhile",
      "    endif",
      "endprocedure"
    ],
    steps: ["If the tree is empty, the new node is the root.", "Otherwise start at the root.", "If the new value is smaller, go left; otherwise go right.", "When the branch you need is empty (null), add the new node there."],
    marks: ["Makes the new node the root if the tree is empty", "Starts at the root", "Compares the new value with the current node", "Goes left if smaller, right if bigger", "Checks whether that child is null", "Adds the new node as the left or right child when it is null", "Repeats / loops until the node is placed"],
    bigO: "O(log n) if balanced, O(n) in the worst case: the same as searching, because adding is a search for the empty space."
  }
];
