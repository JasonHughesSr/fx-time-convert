function addQuick(tz) {
  console.log('addQuick called with:', tz);
  
  try {
    // Simply set the input value and trigger the add button
    // The existing validation in options.js will handle duplicate checking
    const input = document.getElementById('tz-input');
    const addBtn = document.getElementById('add');
    
    console.log('Input element:', input);
    console.log('Add button element:', addBtn);
    
    if (!input || !addBtn) {
      console.error('Required elements not found');
      alert('Error: Required elements not found');
      return;
    }
    
    input.value = tz;
    console.log('Set input value to:', tz);
    
    // Use dispatchEvent instead of click() for better reliability
    addBtn.dispatchEvent(new Event('click', { bubbles: true }));
    console.log('Dispatched click event on add button');
    
  } catch (error) {
    console.error('Error in addQuick:', error);
    alert('Error adding timezone: ' + error.message);
  }
}

// Add event delegation for timezone examples
document.addEventListener('DOMContentLoaded', function() {
  const tzGrid = document.querySelector('.tz-grid');
  if (tzGrid) {
    tzGrid.addEventListener('click', function(event) {
      if (event.target.tagName === 'CODE' && event.target.dataset.tz) {
        const timezone = event.target.dataset.tz;
        console.log('Timezone clicked:', timezone);
        addQuick(timezone);
      }
    });
  }
  
  // Add exit button functionality
  const exitBtn = document.getElementById('exit');
  if (exitBtn) {
    exitBtn.addEventListener('click', function() {
      // Close the current tab
      window.close();
    });
  }
  
  // Add donation button functionality
  const donateBtn = document.getElementById('donate-btn');
  if (donateBtn) {
    donateBtn.addEventListener('click', function() {
      // Open Buy Me a Coffee page in a new tab
      window.open('https://www.buymeacoffee.com/JasonHughesSr', '_blank');
    });
  }
});