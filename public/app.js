// Wait for the DOM to be fully loaded before running the script
document.addEventListener('DOMContentLoaded', () => {

  // --- 1. Select DOM Elements ---
  const expenseForm = document.getElementById('expense-form');
  const expenseList = document.getElementById('expense-list');
  const descriptionInput = document.getElementById('description');
  const amountInput = document.getElementById('amount');
  const categoryInput = document.getElementById('category');

  // Modal elements
  const editModal = document.getElementById('edit-modal');
  const editForm = document.getElementById('edit-form');
  const editIdInput = document.getElementById('edit-id');
  const editDescriptionInput = document.getElementById('edit-description');
  const editAmountInput = document.getElementById('edit-amount');
  const editCategoryInput = document.getElementById('edit-category');
  const closeModalBtn = document.querySelector('.close-modal-btn');

  // Chart element
  const ctx = document.getElementById('category-pie-chart').getContext('2d');
  let categoryChart; // Variable to hold the chart instance

  // API endpoint (backend)
  const apiUrl = '/api/expenses';

  // --- 2. Core Functions ---

  /**
   * Fetches all expenses from the API and renders them.
   * This is the main function to update the UI.
   */
  async function fetchAndRenderExpenses() {
    try {
      const response = await fetch(apiUrl);
      if (!response.ok) throw new Error('Network response was not ok');
      const expenses = await response.json();
      renderExpenseList(expenses);
      renderCategoryChart(expenses);
    } catch (error) {
      console.error('Error fetching expenses:', error);
      expenseList.innerHTML = '<li>Error loading expenses. Is your server running?</li>';
    }
  }

  /**
   * Renders the list of expenses to the DOM.
   * @param {Array} expenses - An array of expense objects.
   */
  function renderExpenseList(expenses) {
    expenseList.innerHTML = ''; // Clear current list
    if (expenses.length === 0) {
      expenseList.innerHTML = '<li>No expenses added yet.</li>';
      return;
    }
    expenses.forEach(expense => {
      const li = document.createElement('li');
      li.innerHTML = `
        <div class="expense-item-info">
          <span class="expense-description">${expense.description}</span>
          <span class="expense-details">
            <span class="expense-category">${expense.category}</span> - 
            <span class="expense-date">${new Date(expense.date).toLocaleDateString()}</span>
          </span>
        </div>
        <div class="expense-item-right">
          <span class="expense-amount">$${expense.amount.toFixed(2)}</span>
          <div class="expense-actions">
            <button class="btn btn-edit" data-id="${expense._id}">Edit</button>
            <button class="btn btn-delete" data-id="${expense._id}">Delete</button>
          </div>
        </div>
      `;
      expenseList.appendChild(li);
    });
  }

  /**
   * Renders the category pie chart using Chart.js.
   * @param {Array} expenses - An array of expense objects.
   */
  function renderCategoryChart(expenses) {
    // Process data: Sum amounts for each category
    const categoryData = expenses.reduce((acc, expense) => {
      const { category, amount } = expense;
      if (!acc[category]) acc[category] = 0;
      acc[category] += amount;
      return acc;
    }, {});
    
    const labels = Object.keys(categoryData);
    const data = Object.values(categoryData);

    // Destroy existing chart if it exists (for real-time update)
    if (categoryChart) categoryChart.destroy();

    // Create new chart
    categoryChart = new Chart(ctx, {
      type: 'pie',
      data: {
        labels: labels,
        datasets: [{
          label: 'Expenses by Category',
          data: data,
          backgroundColor: ['#4a90e2', '#50e3c2', '#f5a623', '#bd10e0', '#e74c3c', '#7ed321'],
          hoverOffset: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'top' },
          title: { display: true, text: 'Expense Breakdown by Category' }
        }
      }
    });
  }

  /**
   * Handles the submission of the "Add Expense" form (CRUD: Create).
   */
  async function handleAddExpense(e) {
    e.preventDefault();
    const newExpense = {
      description: descriptionInput.value,
      amount: parseFloat(amountInput.value),
      category: categoryInput.value
    };
    if (!newExpense.description || isNaN(newExpense.amount) || !newExpense.category) {
      alert('Please fill in all fields correctly.');
      return;
    }
    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newExpense),
      });
      if (!response.ok) throw new Error('Error adding expense');
      expenseForm.reset();
      fetchAndRenderExpenses(); // Re-fetch and update UI
    } catch (error) {
      console.error('Error adding expense:', error);
      alert('Failed to add expense.');
    }
  }

  /**
   * Handles click events on the expense list (for Edit and Delete).
   */
  function handleListClick(e) {
    const id = e.target.dataset.id;
    if (!id) return; // Exit if not clicking a button with data-id

    if (e.target.classList.contains('btn-delete')) {
      handleDeleteExpense(id);
    } else if (e.target.classList.contains('btn-edit')) {
      handleOpenEditModal(id);
    }
  }

  /**
   * Deletes an expense by its ID (CRUD: Delete).
   */
  async function handleDeleteExpense(id) {
    if (!confirm('Are you sure you want to delete this expense?')) return;
    try {
      const response = await fetch(`${apiUrl}/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Error deleting expense');
      fetchAndRenderExpenses(); // Re-fetch and update UI
    } catch (error) {
      console.error('Error deleting expense:', error);
      alert('Failed to delete expense.');
    }
  }

  /**
   * Opens the edit modal and populates it with expense data (CRUD: Update, part 1).
   */
  async function handleOpenEditModal(id) {
    try {
      // Find the expense data (fetching all again is simple, could be optimized)
      const response = await fetch(apiUrl);
      const expenses = await response.json();
      const expense = expenses.find(exp => exp._id === id);
      if (!expense) {
        alert('Expense not found.');
        return;
      }
      
      // Populate the modal form
      editIdInput.value = expense._id;
      editDescriptionInput.value = expense.description;
      editAmountInput.value = expense.amount;
      editCategoryInput.value = expense.category;
      
      // Show the modal
      editModal.style.display = 'block';
    } catch (error) {
      console.error('Error fetching expense details:', error);
      alert('Failed to load expense details.');
    }
  }

  /**
   * Handles the submission of the "Edit Expense" form (CRUD: Update, part 2).
   */
  async function handleEditExpense(e) {
    e.preventDefault();
    const id = editIdInput.value;
    const updatedExpense = {
      description: editDescriptionInput.value,
      amount: parseFloat(editAmountInput.value),
      category: editCategoryInput.value
    };
    if (!updatedExpense.description || isNaN(updatedExpense.amount) || !updatedExpense.category) {
      alert('Please fill in all fields correctly.');
      return;
    }
    try {
      const response = await fetch(`${apiUrl}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedExpense),
      });
      if (!response.ok) throw new Error('Error updating expense');
      editModal.style.display = 'none'; // Close modal
      fetchAndRenderExpenses(); // Re-fetch and update UI
    } catch (error) {
      console.error('Error updating expense:', error);
      alert('Failed to update expense.');
    }
  }

  // --- 3. Event Listeners & Initialization ---

  // Initial load
  fetchAndRenderExpenses();

  // Add listeners
  expenseForm.addEventListener('submit', handleAddExpense);
  editForm.addEventListener('submit', handleEditExpense);
  expenseList.addEventListener('click', handleListClick); // Use event delegation

  // Modal close logic
  closeModalBtn.addEventListener('click', () => {
    editModal.style.display = 'none';
  });
  window.addEventListener('click', (e) => {
    if (e.target === editModal) {
      editModal.style.display = 'none';
    }
  });

});