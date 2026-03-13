const express = require('express');
const router = express.Router();
const { getData, saveData } = require('../utils');

const BOOKS_FILE = 'books.json';
const TRANSACTIONS_FILE = 'transactions.json';
const REQUESTS_FILE = 'requests.json';
const NOTIFICATIONS_FILE = 'notifications.json';

// Get all books
router.get('/books', (req, res) => {
    const books = getData(BOOKS_FILE);
    res.json(books);
});



// Add a book (Admin only)
router.post('/books', (req, res) => {
    const { title, author, category, role } = req.body;
    if (role !== 'admin') {
        return res.status(403).json({ message: 'Access denied' });
    }
    const books = getData(BOOKS_FILE);
    const newBook = {
        id: Date.now().toString(),
        title,
        author,
        category,
        status: 'available'
    };
    books.push(newBook);
    saveData(BOOKS_FILE, books);

    // ── Notify students whose pending request matches this book title ──
    const requests = getData(REQUESTS_FILE);
    const notifications = getData(NOTIFICATIONS_FILE);
    const normalizedTitle = title.trim().toLowerCase();

    requests.forEach((req, idx) => {
        if (
            req.status === 'pending' &&
            req.bookTitle.trim().toLowerCase() === normalizedTitle
        ) {
            // Auto-approve the matching request
            requests[idx].status = 'approved';
            requests[idx].updatedAt = new Date().toISOString();

            // Create a notification for that student
            notifications.push({
                id: Date.now().toString() + idx,
                userId: req.userId,
                type: 'book_available',
                bookTitle: title,
                bookAuthor: author,
                message: `Great news! The book "${title}" you requested is now available in the library.`,
                read: false,
                createdAt: new Date().toISOString()
            });
        }
    });

    saveData(REQUESTS_FILE, requests);
    saveData(NOTIFICATIONS_FILE, notifications);

    res.json({ message: 'Book added successfully', book: newBook });
});

// Issue a book
router.post('/issue', (req, res) => {
    const { bookId, userId } = req.body;
    const books = getData(BOOKS_FILE);
    const transactions = getData(TRANSACTIONS_FILE);

    const bookIndex = books.findIndex(b => b.id === bookId);
    if (bookIndex === -1) {
        return res.status(404).json({ message: 'Book not found' });
    }
    if (books[bookIndex].status !== 'available') {
        return res.status(400).json({ message: 'Book not available' });
    }

    books[bookIndex].status = 'borrowed';
    saveData(BOOKS_FILE, books);

    const transaction = {
        id: Date.now().toString(),
        bookId,
        userId,
        // Using local time for simplicity in this demo, ideally UTC
        issueDate: new Date().toISOString(),
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
        returnDate: null,
        fine: 0
    };
    transactions.push(transaction);
    saveData(TRANSACTIONS_FILE, transactions);

    res.json({ message: 'Book issued successfully', transaction });
});

// Return a book
router.post('/return', (req, res) => {
    const { bookId, userId } = req.body;
    const books = getData(BOOKS_FILE);
    const transactions = getData(TRANSACTIONS_FILE);

    const bookIndex = books.findIndex(b => b.id === bookId);
    if (bookIndex === -1) return res.status(404).json({ message: 'Book not found' });

    // Find active transaction for this book and user
    // Note: In a real app, bookId should be unique physically, so checking bookId alone for active transaction is enough
    const transactionIndex = transactions.findIndex(t => t.bookId === bookId && !t.returnDate);

    if (transactionIndex === -1) return res.status(404).json({ message: 'No active transaction found for this book' });

    // Calculate fine
    const dueDate = new Date(transactions[transactionIndex].dueDate);
    const returnDate = new Date();
    let fine = 0;
    if (returnDate > dueDate) {
        const diffTime = Math.abs(returnDate - dueDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        fine = diffDays * 10; // 10 units per day fine
    }

    transactions[transactionIndex].returnDate = returnDate.toISOString();
    transactions[transactionIndex].fine = fine;
    saveData(TRANSACTIONS_FILE, transactions);

    books[bookIndex].status = 'available';
    saveData(BOOKS_FILE, books);

    res.json({ message: 'Book returned successfully', fine });
});

// Get user transactions
router.get('/transactions/:userId', (req, res) => {
    const { userId } = req.params;
    const transactions = getData(TRANSACTIONS_FILE);
    const userTransactions = transactions.filter(t => t.userId === userId);
    res.json(userTransactions);
});

// Get all transactions (Admin)
router.get('/transactions', (req, res) => {
    const transactions = getData(TRANSACTIONS_FILE);
    res.json(transactions);
});

// ── Book Requests ──────────────────────────────────────────────



// Student submits a book request
router.post('/requests', (req, res) => {
    const { userId, userName, bookTitle, bookAuthor, reason } = req.body;
    if (!userId || !bookTitle) {
        return res.status(400).json({ message: 'userId and bookTitle are required' });
    }
    const requests = getData(REQUESTS_FILE);
    const newRequest = {
        id: Date.now().toString(),
        userId,
        userName: userName || 'Unknown',
        bookTitle,
        bookAuthor: bookAuthor || '',
        reason: reason || '',
        status: 'pending',   // pending | approved | rejected
        submittedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
    };
    requests.push(newRequest);
    saveData(REQUESTS_FILE, requests);
    res.json({ message: 'Request submitted successfully', request: newRequest });
});

// Admin fetches all book requests
router.get('/requests', (req, res) => {
    const requests = getData(REQUESTS_FILE);
    // Sort newest first
    res.json(requests.slice().reverse());
});

// Admin updates request status (approve / reject)
router.patch('/requests/:id', (req, res) => {
    const { id } = req.params;
    const { status } = req.body;   // 'approved' | 'rejected'
    if (!['approved', 'rejected'].includes(status)) {
        return res.status(400).json({ message: 'Invalid status' });
    }
    const requests = getData(REQUESTS_FILE);
    const idx = requests.findIndex(r => r.id === id);
    if (idx === -1) return res.status(404).json({ message: 'Request not found' });

    requests[idx].status = status;
    requests[idx].updatedAt = new Date().toISOString();
    saveData(REQUESTS_FILE, requests);
    res.json({ message: `Request ${status}`, request: requests[idx] });
});

// ── Notifications ──────────────────────────────────────────────

// Get unread notifications for a student
router.get('/notifications/:userId', (req, res) => {
    const { userId } = req.params;
    const notifications = getData(NOTIFICATIONS_FILE);
    const userNotifs = notifications
        .filter(n => n.userId === userId && !n.read)
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    res.json(userNotifs);
});

// Mark a notification as read
router.patch('/notifications/:id/read', (req, res) => {
    const { id } = req.params;
    const notifications = getData(NOTIFICATIONS_FILE);
    const idx = notifications.findIndex(n => n.id === id);
    if (idx === -1) return res.status(404).json({ message: 'Not found' });
    notifications[idx].read = true;
    saveData(NOTIFICATIONS_FILE, notifications);
    res.json({ message: 'Marked as read' });
});

module.exports = router;
