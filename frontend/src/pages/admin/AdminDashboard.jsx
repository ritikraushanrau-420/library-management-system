import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../../context/AuthContext';

const AdminDashboard = () => {
    const [books, setBooks] = useState([]);
    const [transactions, setTransactions] = useState([]);
    const [bookRequests, setBookRequests] = useState([]);
    const [newBook, setNewBook] = useState({ title: '', author: '', category: '' });
    const [searchTerm, setSearchTerm] = useState('');
    const { user } = useContext(AuthContext);

    useEffect(() => {
        fetchBooks();
        fetchTransactions();
        fetchRequests();
    }, []);

    const fetchBooks = async () => {
        try {
            const res = await axios.get('http://localhost:8000/api/library/books');
            setBooks(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchTransactions = async () => {
        try {
            const res = await axios.get('http://localhost:8000/api/library/transactions');
            setTransactions(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchRequests = async () => {
        try {
            const res = await axios.get('http://localhost:8000/api/library/requests');
            setBookRequests(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleRequestAction = async (id, status) => {
        try {
            await axios.patch(`http://localhost:8000/api/library/requests/${id}`, { status });
            fetchRequests();
        } catch (err) {
            alert('Failed to update request');
        }
    };

    const handleAddBook = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8000/api/library/books', { ...newBook, role: user.role });
            setNewBook({ title: '', author: '', category: '' });
            fetchBooks();
            alert('Book added successfully');
        } catch (error) {
            alert('Failed to add book');
        }
    };

    const filteredBooks = books.filter(book =>
        book.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
        book.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="container mx-auto p-6 max-w-7xl animate-in fade-in duration-700">
            <header className="flex justify-between items-center mb-10">
                <div>
                    <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Admin Dashboard</h1>
                    <p className="text-gray-500 mt-1">Manage physical library and track circulation</p>
                </div>
                <div className="bg-blue-50 border border-blue-100 px-4 py-2 rounded-lg">
                    <span className="text-blue-700 font-medium">Total Books: {books.length}</span>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-12">
                {/* Add Book Section */}
                <div className="lg:col-span-1 bg-white p-8 rounded-2xl shadow-xl shadow-gray-100 border border-gray-100 h-fit sticky top-6">
                    <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                        <span className="bg-blue-100 text-blue-600 p-2 rounded-lg mr-3">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
                        </span>
                        Add New Book
                    </h2>
                    <form onSubmit={handleAddBook} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Book Title</label>
                            <input
                                type="text"
                                placeholder="e.g. The Midnight Library"
                                value={newBook.title}
                                onChange={(e) => setNewBook({ ...newBook, title: e.target.value })}
                                className="w-full border-gray-200 border p-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
                            <input
                                type="text"
                                placeholder="e.g. Matt Haig"
                                value={newBook.author}
                                onChange={(e) => setNewBook({ ...newBook, author: e.target.value })}
                                className="w-full border-gray-200 border p-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                            <input
                                type="text"
                                placeholder="e.g. Fiction"
                                value={newBook.category}
                                onChange={(e) => setNewBook({ ...newBook, category: e.target.value })}
                                className="w-full border-gray-200 border p-3 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all outline-none"
                                required
                            />
                        </div>
                        <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl hover:bg-blue-700 transform hover:-translate-y-0.5 transition-all shadow-lg shadow-blue-200 mt-2">
                            Store in Database
                        </button>
                    </form>
                </div>

                {/* Books List */}
                <div className="lg:col-span-2">
                    <div className="bg-white rounded-2xl shadow-xl shadow-gray-100 border border-gray-100 overflow-hidden">
                        <div className="p-6 border-b border-gray-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
                            <h2 className="text-2xl font-bold text-gray-800">Inventory Status</h2>
                            <div className="relative">
                                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                                </span>
                                <input
                                    type="text"
                                    placeholder="Search library..."
                                    className="pl-10 pr-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none w-full md:w-64 transition-all"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                />
                            </div>
                        </div>
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-100">
                                <thead className="bg-gray-50/50">
                                    <tr>
                                        <th className="py-4 px-6 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Book Details</th>
                                        <th className="py-4 px-6 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Category</th>
                                        <th className="py-4 px-6 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-50">
                                    {filteredBooks.length > 0 ? filteredBooks.map(book => (
                                        <tr key={book.id} className="hover:bg-gray-50/50 transition-colors">
                                            <td className="py-4 px-6">
                                                <div className="font-semibold text-gray-900">{book.title}</div>
                                                <div className="text-sm text-gray-500">{book.author}</div>
                                            </td>
                                            <td className="py-4 px-6">
                                                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700">
                                                    {book.category}
                                                </span>
                                            </td>
                                            <td className="py-4 px-6">
                                                <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold leading-none ${book.status === 'available' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                                                    }`}>
                                                    <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${book.status === 'available' ? 'bg-green-500' : 'bg-orange-500'}`}></span>
                                                    {book.status.charAt(0).toUpperCase() + book.status.slice(1)}
                                                </span>
                                            </td>
                                        </tr>
                                    )) : (
                                        <tr>
                                            <td colSpan="3" className="py-10 text-center text-gray-400 italic">No books matching your query</td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* Transactions Section */}
            <div className="mt-12">
                <div className="bg-white rounded-2xl shadow-xl shadow-gray-100 border border-gray-100 overflow-hidden">
                    <div className="p-8 border-b border-gray-50">
                        <h2 className="text-2xl font-bold text-gray-800">Latest Transactions</h2>
                        <p className="text-sm text-gray-500 mt-1">Real-time logs of library circulation</p>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-100">
                            <thead className="bg-gray-50/50">
                                <tr>
                                    <th className="py-4 px-8 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Borrower ID</th>
                                    <th className="py-4 px-8 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Activities</th>
                                    <th className="py-4 px-8 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Action Taken</th>
                                    <th className="py-4 px-8 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Fine (USD)</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-50">
                                {transactions.length > 0 ? transactions.map(t => (
                                    <tr key={t.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="py-4 px-8 font-mono text-xs text-blue-600">{t.userId.substring(0, 8)}...</td>
                                        <td className="py-4 px-8">
                                            <div className="flex flex-col">
                                                <span className="text-xs text-gray-400">Issued: {new Date(t.issueDate).toLocaleDateString()}</span>
                                                <span className="text-xs text-gray-400">Due: {new Date(t.dueDate).toLocaleDateString()}</span>
                                            </div>
                                        </td>
                                        <td className="py-4 px-8">
                                            {t.returnDate ? (
                                                <span className="text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded">Returned on {new Date(t.returnDate).toLocaleDateString()}</span>
                                            ) : (
                                                <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded italic">Still in Possession</span>
                                            )}
                                        </td>
                                        <td className="py-4 px-8 text-right font-bold text-gray-900">
                                            {t.fine > 0 ? (
                                                <span className="text-red-500">${t.fine.toFixed(2)}</span>
                                            ) : '-'}
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="4" className="py-10 text-center text-gray-400 italic">No activity recorded yet</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
            {/* Book Requests Inbox */}
            <div className="mt-12 mb-10">
                <div className="bg-white rounded-2xl shadow-xl shadow-gray-100 border border-gray-100 overflow-hidden">
                    <div className="p-8 border-b border-gray-50 flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">📬 Book Requests Inbox</h2>
                            <p className="text-sm text-gray-500 mt-1">Student requests for books not in the library</p>
                        </div>
                        <span className="bg-indigo-100 text-indigo-700 text-sm font-bold px-4 py-1.5 rounded-full">
                            {bookRequests.filter(r => r.status === 'pending').length} Pending
                        </span>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-100">
                            <thead className="bg-gray-50/50">
                                <tr>
                                    <th className="py-4 px-6 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Student</th>
                                    <th className="py-4 px-6 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Book Requested</th>
                                    <th className="py-4 px-6 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Reason</th>
                                    <th className="py-4 px-6 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
                                    <th className="py-4 px-6 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                    <th className="py-4 px-6 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-50">
                                {bookRequests.length > 0 ? bookRequests.map(req => (
                                    <tr key={req.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="py-4 px-6">
                                            <div className="font-semibold text-gray-900">{req.userName}</div>
                                            <div className="text-xs text-gray-400 font-mono">{req.userId?.substring(0, 8)}...</div>
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="font-semibold text-gray-900">{req.bookTitle}</div>
                                            {req.bookAuthor && <div className="text-sm text-gray-500">{req.bookAuthor}</div>}
                                        </td>
                                        <td className="py-4 px-6 max-w-xs">
                                            <p className="text-sm text-gray-600 truncate">{req.reason || <span className="italic text-gray-400">—</span>}</p>
                                        </td>
                                        <td className="py-4 px-6 text-sm text-gray-500">
                                            {new Date(req.submittedAt).toLocaleDateString()}
                                        </td>
                                        <td className="py-4 px-6">
                                            {req.status === 'pending' && (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-yellow-100 text-yellow-700">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 mr-1.5"></span>Pending
                                                </span>
                                            )}
                                            {req.status === 'approved' && (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 mr-1.5"></span>Approved
                                                </span>
                                            )}
                                            {req.status === 'rejected' && (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-bold bg-red-100 text-red-700">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-1.5"></span>Rejected
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-4 px-6">
                                            {req.status === 'pending' ? (
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleRequestAction(req.id, 'approved')}
                                                        className="px-3 py-1.5 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 transition-colors"
                                                    >✓ Approve</button>
                                                    <button
                                                        onClick={() => handleRequestAction(req.id, 'rejected')}
                                                        className="px-3 py-1.5 bg-red-500 text-white text-xs font-bold rounded-lg hover:bg-red-600 transition-colors"
                                                    >✕ Reject</button>
                                                </div>
                                            ) : (
                                                <span className="text-xs text-gray-400 italic">Actioned</span>
                                            )}
                                        </td>
                                    </tr>
                                )) : (
                                    <tr>
                                        <td colSpan="6" className="py-10 text-center text-gray-400 italic">No book requests yet</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
