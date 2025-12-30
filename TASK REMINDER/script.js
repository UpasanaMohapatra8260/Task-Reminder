//GLOBAL VARIABLES----------------------------------------------------------------------------------------
let taskdata ={};                                       // Object to store task data for localStorage
const todo = document.querySelector('#todo');           // Reference to 'To Do column 
const progress = document.querySelector('#progress');   // Reference to 'In Progress' column
const done = document.querySelector('#done');           // Reference to 'Done' column
let dragElemnet = null;                                 // Variable to store the currently dragged element


//FUNCTION: ADD TASK--------------------------------------------------------------------------------------

// Creates a new task element with title, description, and adds it to specified column
function addTask(title, description, column){ 

    const div = document.createElement('div');          // Create task div element
    div.classList.add('task');                          // Add 'task' class for styling
    div.setAttribute('draggable','true');               // Make task draggable

    // Set inner HTML with task title, description, and delete button-------------------------------------
    div.innerHTML = `                   
        <h2>${title}</h2>
        <p>${description}</p>
        <button>Delete</button>
        `
    column.appendChild(div);                           // Append task to the specified column

    // Delete functionality-------------------------------------------------------------------------------
    const deleteButton = div.querySelector('button');   // get delete button
    deleteButton.addEventListener('click', () => {       
        div.remove();                                   // Remove task from DOM
        updateTaskcount();                              // function-call to Update count and local storage
    });

    // Add drag listeners FIRST---------------------------------------------------------------------------
    div.addEventListener("dragstart",(e) => {
        dragElemnet = div;                             // Store dragged element in div
        div.style.opacity = '0.5';                     // opacity seems to be semi transparent
    });

    div.addEventListener("dragend",(e) => {
        div.style.opacity = '1';                       // opacity should bem 100%
    });
    return div;                                        // Return the created task element
}

// FUNCTION: UPDATE TASK----------------------------------------------------------------------------------

// Updates task counts, saves to localStorage, and syncs taskdata object
function updateTaskcount(){
    [todo, progress, done].forEach(col => {                    // Loop through all three columns
        const task = col.querySelectorAll('.task');            // Get all task in column
        const count = col.querySelector('.right');             // Get the count display elemnet

        // Map tasks to data objects with title and description
        taskdata[col.id] = Array.from(task).map(t => {         
            return {
                title: t.querySelector('h2').innerText,
                description: t.querySelector('p').innerText
            }
        });

        localStorage.setItem('task',JSON.stringify(taskdata)); // Save updated task data to localStorage
        count.innerText = task.length;                         // Update displayed count
    });
}


//LOAD TASKS FROM LOCALSTORAGE----------------------------------------------------------------------------

// Check if tasks exist in localStorage and load them on page load
if(localStorage.getItem('task')){
    const data = JSON.parse(localStorage.getItem('task'));    // Parse stored JSON data

    for(const col in data){                                   // Loop through each column data
        const column = document.querySelector(`#${col}`);     // Get column element
        data[col].forEach(task => {                           // Create task for each saved task 
            addTask(task.title, task.description, column);
        }); 
    }
    updateTaskcount();                                        // Update counts after loading
}
    
// MAKE EXISTING TASKS DRAGGABLE--------------------------------------------------------------------------
// Select all tasks that exist in DOM (for backward compatibility)
const tasks = document.querySelectorAll('.task');
// Add drag event listeners to existing tasks-------------------------------------------------------------
tasks.forEach(task => {
   
    task.addEventListener('dragstart', (e) => {                // When drag starts
        dragElemnet = task;                                    // Store dragged element
        task.style.opacity = '0.5';                            // Make semi-transparent
    });
    
    task.addEventListener('dragend', (e) => {
        task.style.opacity = '1';                              // Restore opacity
    });
});


// FUNCTION: ALLOW DROP ON COLUMNS------------------------------------------------------------------------

// Sets up drop zone functionality for task columns
function allowDrop(column){
    column.addEventListener('dragenter', (e) => {            // When dragged element enters column
        e.preventDefault();                                  // Allow drop
        column.classList.add('hover-over');                  // Add hover styling
    });
    
    // When dragged element leaves column-----------------------------------------------------------------
    column.addEventListener('dragleave', (e) => {
        e.preventDefault();
        column.classList.remove('hover-over');               // Remove hover styling
    });

    // While dragging over column (fires continuously)----------------------------------------------------
    column.addEventListener('dragover', (e) => {
        e.preventDefault();
    });
    
    // When element is dropped in column------------------------------------------------------------------
    column.addEventListener('drop', (e) => {
        e.preventDefault();
        column.appendChild(dragElemnet);                    // Move task to new column
        column.classList.remove('hover-over');              // Remove hover styling           
        updateTaskcount();                                  // Update counts and save
    });
}

// Enable drop functionality on all three columns---------------------------------------------------------
allowDrop(todo);
allowDrop(progress);
allowDrop(done);



// Modal functionality/logic------------------------------------------------------------------------------
const toggelModalBtn = document.querySelector('#toggel-modal');
const modalBg = document.querySelector('.modal .bg');
const modal = document.querySelector('.modal');
const addNewtaskButton = document.querySelector('#add-new-task');



// Toggle modal visibility when button is clicked---------------------------------------------------------
toggelModalBtn.addEventListener('click', () => {
    modal.classList.toggle('active');                          // Show/hide modal
})

// Close modal when clicking on background----------------------------------------------------------------
modalBg.addEventListener("click",()=>{
    modal.classList.remove('active');                          // Hide modal
});

// ADD NEW TASK FUNCTIONALITY-----------------------------------------------------------------------------

// Handle adding new task when form is submitted
addNewtaskButton.addEventListener('click',() =>{
    // Get input values
    const taskTitle = document.querySelector('#task-title-input').value;          
    const taskDescription = document.querySelector('#task-description-input').value;

    addTask(taskTitle, taskDescription, todo);            // Create new task in 'To Do' column
    updateTaskcount();                                    // Update counts and localStorage
    modal.classList.remove('active');                     // Close modal
    
    // Clear input fields for next task-------------------------------------------------------------------
    document.querySelector('#task-title-input').value = '';
    document.querySelector('#task-description-input').value = '';
});