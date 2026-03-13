import { useState, useEffect, useContext } from 'react';
import axios from 'axios';
import AuthContext from '../../context/AuthContext';

const UserDashboard = () => {
    const [books, setBooks] = useState([]);
    const [myTransactions, setMyTransactions] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const { user } = useContext(AuthContext);

    const [myRequests, setMyRequests] = useState([]);
    const [notifications, setNotifications] = useState([]);

    useEffect(() => {
        if (user?.id) {
            fetchBooks();
            fetchMyTransactions();
            fetchMyRequests();
            fetchNotifications();
        }
    }, [user?.id]);

    const fetchBooks = async () => {
        try {
            const res = await axios.get('http://localhost:8000/api/library/books');
            setBooks(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchMyTransactions = async () => {
        try {
            const res = await axios.get(`http://localhost:8000/api/library/transactions/${user.id}`);
            setMyTransactions(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchMyRequests = async () => {
        try {
            const res = await axios.get('http://localhost:8000/api/library/requests');
            const mine = res.data.filter(r => r.userId === user.id);
            setMyRequests(mine);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchNotifications = async () => {
        try {
            const res = await axios.get(`http://localhost:8000/api/library/notifications/${user.id}`);
            setNotifications(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const dismissNotification = async (id) => {
        try {
            await axios.patch(`http://localhost:8000/api/library/notifications/${id}/read`);
            setNotifications(prev => prev.filter(n => n.id !== id));
        } catch (err) {
            console.error(err);
        }
    };

    const [requestTitle, setRequestTitle] = useState('');
    const [requestAuthor, setRequestAuthor] = useState('');
    const [requestNotes, setRequestNotes] = useState('');
    const [requestStatus, setRequestStatus] = useState(''); // '' | 'success' | 'error'

    const handleIssue = async (bookId) => {
        try {
            await axios.post('http://localhost:8000/api/library/issue', { bookId, userId: user.id });
            alert('Book issued successfully!');
            fetchBooks();
            fetchMyTransactions();
        } catch (error) {
            alert(error.response?.data?.message || 'Failed to issue book');
        }
    };

    const handleRequestSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:8000/api/library/requests', {
                userId: user.id,
                userName: user.username,
                bookTitle: requestTitle,
                bookAuthor: requestAuthor,
                reason: requestNotes
            });
            setRequestStatus('success');
            setRequestTitle('');
            setRequestAuthor('');
            setRequestNotes('');
            fetchMyRequests(); // refresh the list
            setTimeout(() => setRequestStatus(''), 4000);
        } catch {
            setRequestStatus('error');
            setTimeout(() => setRequestStatus(''), 4000);
        }
    };

    const handleReturn = async (bookId) => {
        try {
            const res = await axios.post('http://localhost:8000/api/library/return', { bookId, userId: user.id });
            alert(`Book returned. Fine: $${res.data.fine}`);
            fetchBooks();
            fetchMyTransactions();
        } catch (error) {
            alert('Failed to return book');
        }
    };

    const borrowedBooksCount = myTransactions.filter(t => !t.returnDate).length;

    const filteredAvailableBooks = books.filter(b =>
        b.status === 'available' &&
        (b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            b.author.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div className="container mx-auto p-6 max-w-7xl animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* ── Book Available Notifications (only for requesting student) ── */}
            {notifications.map(notif => (
                <div key={notif.id} className="flex items-start gap-4 mb-4 px-6 py-4 rounded-2xl border bg-green-50 border-green-200 shadow-sm">
                    <div className="w-10 h-10 rounded-xl bg-green-100 flex items-center justify-center flex-shrink-0">
                        <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" /></svg>
                    </div>
                    <div className="flex-1">
                        <p className="font-bold text-green-800 text-sm">📚 Your requested book is now available!</p>
                        <p className="text-green-700 text-sm mt-0.5">{notif.message}</p>
                        <p className="text-green-500 text-xs mt-1">{new Date(notif.createdAt).toLocaleString()}</p>
                    </div>
                    <button
                        onClick={() => dismissNotification(notif.id)}
                        className="text-green-400 hover:text-green-700 transition-colors flex-shrink-0 mt-0.5"
                        title="Dismiss"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>
            ))}

            {/* ── Request Status Banner (shows most recent request state) ── */}
            {notifications.length === 0 && myRequests.length > 0 && (() => {
                const latest = myRequests[0];
                const isApproved = latest.status === 'approved';
                const isRejected = latest.status === 'rejected';
                const isPending = latest.status === 'pending';
                return (
                    <div className={`flex items-center gap-4 mb-6 px-6 py-4 rounded-2xl border shadow-sm ${isApproved ? 'bg-green-50 border-green-200' :
                        isRejected ? 'bg-red-50 border-red-200' :
                            'bg-yellow-50 border-yellow-200'
                        }`}>
                        {/* Icon */}
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${isApproved ? 'bg-green-100' : isRejected ? 'bg-red-100' : 'bg-yellow-100'
                            }`}>
                            {isPending && (
                                <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            )}
                            {isApproved && (
                                <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                            )}
                            {isRejected && (
                                <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            )}
                        </div>
                        {/* Text */}
                        <div className="flex-1">
                            <p className={`font-bold text-sm ${isApproved ? 'text-green-800' : isRejected ? 'text-red-800' : 'text-yellow-800'}`}>
                                {isPending && `Your request for "${latest.bookTitle}" is pending review.`}
                                {isApproved && `Great news! Your request for "${latest.bookTitle}" has been approved.`}
                                {isRejected && `Your request for "${latest.bookTitle}" could not be fulfilled at this time.`}
                            </p>
                            <p className={`text-xs mt-0.5 ${isApproved ? 'text-green-600' : isRejected ? 'text-red-500' : 'text-yellow-600'}`}>
                                {isPending && 'The librarian will review it shortly.'}
                                {isApproved && 'The book will be added to the library soon. Keep an eye out!'}
                                {isRejected && 'You can submit a different request below.'}
                            </p>
                        </div>
                        {/* Badge */}
                        <span className={`text-xs font-bold px-3 py-1.5 rounded-full flex-shrink-0 ${isApproved ? 'bg-green-100 text-green-700' :
                            isRejected ? 'bg-red-100 text-red-600' :
                                'bg-yellow-100 text-yellow-700'
                            }`}>
                            {isPending ? '🕐 Pending' : isApproved ? '✅ Approved' : '❌ Rejected'}
                        </span>
                    </div>
                );
            })()}

            <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Student Library</h1>
                    <p className="text-gray-500 mt-2 text-lg">Explore thousands of titles and manage your activity</p>
                </div>
                <div className="flex gap-4">
                    <div className="bg-white px-6 py-3 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3">
                        <div className="w-10 h-10 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center font-bold">
                            {borrowedBooksCount}
                        </div>
                        <span className="text-sm font-medium text-gray-600 uppercase tracking-wider">Books Borrowed</span>
                    </div>
                </div>
            </header>

            {/* Sticky Search Bar */}
            <div className="sticky top-4 z-10 mb-12">
                <div className="bg-white/80 backdrop-blur-md p-2 rounded-2xl shadow-lg border border-white/20 max-w-2xl mx-auto">
                    <div className="relative">
                        <span className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                            <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                        </span>
                        <input
                            type="text"
                            placeholder="Find your next great read by title or author..."
                            className="w-full pl-12 pr-4 py-4 bg-transparent border-none focus:ring-0 text-gray-800 text-lg outline-none"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
            </div>

            {/* My Borrowed Books */}
            <section className="mb-16">
                <div className="flex items-center gap-3 mb-8">
                    <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Active Loans</h2>
                    <div className="h-px bg-gray-200 flex-grow"></div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {books.filter(b => b.status === 'borrowed').map(book => {
                        const txn = myTransactions.find(t => t.bookId === book.id && !t.returnDate);
                        if (!txn) return null;

                        const dueDate = new Date(txn.dueDate);
                        const daysLeft = Math.ceil((dueDate - new Date()) / (1000 * 60 * 60 * 24));
                        const isOverdue = daysLeft < 0;

                        return (
                            <div key={book.id} className={`group bg-white p-1 rounded-3xl shadow-xl transition-all hover:shadow-2xl hover:-translate-y-1 overflow-hidden border ${isOverdue ? 'border-red-100 ring-4 ring-red-50' : 'border-gray-50'}`}>
                                <div className={`p-6 rounded-[calc(1.5rem-2px)] ${isOverdue ? 'bg-red-50/30' : 'bg-gray-50/30'}`}>
                                    <div className="flex justify-between items-start mb-4">
                                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${isOverdue ? 'bg-red-100 text-red-700' : 'bg-indigo-100 text-indigo-700'}`}>
                                            {isOverdue ? 'Overdue' : 'Due Soon'}
                                        </span>
                                        <div className="text-right">
                                            <p className="text-[10px] text-gray-400 uppercase font-bold tracking-tighter">Due on</p>
                                            <p className="text-xs font-bold text-gray-700">{dueDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</p>
                                        </div>
                                    </div>

                                    <h3 className="font-extrabold text-xl text-gray-800 mb-1 leading-tight group-hover:text-indigo-600 transition-colors">{book.title}</h3>
                                    <p className="text-gray-500 font-medium mb-6">by {book.author}</p>

                                    <div className="flex items-center justify-between mt-auto">
                                        <div className="flex flex-col">
                                            <span className={`text-sm font-black ${isOverdue ? 'text-red-500' : 'text-emerald-500'}`}>
                                                {isOverdue ? `${Math.abs(daysLeft)} days late` : `${daysLeft} days left`}
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => handleReturn(book.id)}
                                            className="px-6 py-2.5 bg-gray-900 text-white text-sm font-bold rounded-xl hover:bg-indigo-600 transition-all shadow-lg active:scale-95"
                                        >
                                            Return
                                        </button>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                    {borrowedBooksCount === 0 && (
                        <div className="col-span-full py-12 flex flex-col items-center justify-center bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
                            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4 text-gray-400">
                                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.168.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
                            </div>
                            <p className="text-gray-500 font-medium">Your reading list is empty. Start exploring!</p>
                        </div>
                    )}
                </div>
            </section>

            {/* Available Books */}
            <section>
                <div className="flex items-center gap-3 mb-8">
                    <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Available to Borrow</h2>
                    <div className="h-px bg-gray-200 flex-grow"></div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {filteredAvailableBooks.map(book => (
                        <div key={book.id} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 hover:shadow-xl hover:border-indigo-100 transition-all flex flex-col group">
                            <div className="w-full aspect-[3/4] bg-gray-100 rounded-xl mb-4 overflow-hidden relative">
                                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/40 to-transparent"></div>
                                <div className="absolute bottom-3 left-3 flex gap-2">
                                    <span className="px-2 py-0.5 bg-white/90 backdrop-blur-sm text-[10px] font-bold text-gray-800 rounded-md">
                                        {book.category}
                                    </span>
                                </div>
                            </div>
                            <h3 className="font-bold text-gray-900 group-hover:text-indigo-600 transition-colors line-clamp-2 min-h-[3rem]">{book.title}</h3>
                            <p className="text-sm text-gray-500 mb-6 font-medium italic">by {book.author}</p>

                            <button
                                onClick={() => handleIssue(book.id)}
                                className="mt-auto py-3 bg-white border-2 border-gray-900 text-gray-900 font-bold rounded-xl hover:bg-gray-900 hover:text-white transition-all text-sm active:scale-95"
                            >
                                Borrow Now
                            </button>
                        </div>
                    ))}
                    {filteredAvailableBooks.length === 0 && (
                        <div className="col-span-full py-16 text-center">
                            <h3 className="text-xl font-bold text-gray-400">"Every secret is a book without a reader."</h3>
                            <p className="text-gray-400 mt-2 italic">- No results found for "{searchTerm}" -</p>
                        </div>
                    )}
                </div>
            </section>
            {/* Request a New Book Section */}
            <section className="mt-20 mb-16">
                <div className="flex items-center gap-3 mb-8">
                    <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Request a New Book</h2>
                    <div className="h-px bg-gray-200 flex-grow"></div>
                </div>

                <div className="bg-gradient-to-br from-indigo-50 to-white p-8 md:p-12 rounded-[2rem] border border-indigo-100 shadow-xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 -mr-16 -mt-16 w-64 h-64 bg-indigo-200/20 rounded-full blur-3xl group-hover:bg-indigo-300/30 transition-all duration-700"></div>

                    <div className="flex flex-col lg:flex-row gap-12 relative z-10">
                        <div className="lg:w-1/3">
                            <h3 className="text-3xl font-black text-gray-900 mb-4 leading-tight">Can't find what you're looking for?</h3>
                            <p className="text-gray-600 text-lg mb-6 leading-relaxed">
                                Our collection is constantly growing. If there's a specific title or author you'd like to see in our library, let us know!
                            </p>
                            <div className="flex items-center gap-4 text-indigo-600 font-bold">
                                <span className="w-12 h-12 bg-white rounded-2xl shadow-md flex items-center justify-center">
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path></svg>
                                </span>
                                <span>Sent directly to Librarian</span>
                            </div>
                        </div>

                        <div className="lg:w-2/3">
                            <form onSubmit={handleRequestSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Book Title</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. The Great Gatsby"
                                        className="w-full px-6 py-4 bg-white border-2 border-transparent focus:border-indigo-500 rounded-2xl shadow-sm outline-none transition-all text-gray-800"
                                        value={requestTitle}
                                        onChange={(e) => setRequestTitle(e.target.value)}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Author Name</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. F. Scott Fitzgerald"
                                        className="w-full px-6 py-4 bg-white border-2 border-transparent focus:border-indigo-500 rounded-2xl shadow-sm outline-none transition-all text-gray-800"
                                        value={requestAuthor}
                                        onChange={(e) => setRequestAuthor(e.target.value)}
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-bold text-gray-700 mb-2 uppercase tracking-wide">Why do you want this book? (Optional)</label>
                                    <textarea
                                        rows="3"
                                        placeholder="Tell us a bit about why we should add this to our collection..."
                                        className="w-full px-6 py-4 bg-white border-2 border-transparent focus:border-indigo-500 rounded-2xl shadow-sm outline-none transition-all text-gray-800 resize-none"
                                        value={requestNotes}
                                        onChange={(e) => setRequestNotes(e.target.value)}
                                    ></textarea>
                                </div>
                                <div className="md:col-span-2 flex flex-col gap-3">
                                    {requestStatus === 'success' && (
                                        <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 px-5 py-3 rounded-2xl text-sm font-semibold">
                                            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                                            Request submitted! The librarian will review it shortly.
                                        </div>
                                    )}
                                    {requestStatus === 'error' && (
                                        <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-5 py-3 rounded-2xl text-sm font-semibold">
                                            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                            Failed to submit. Please try again.
                                        </div>
                                    )}
                                    <div className="flex justify-end">
                                        <button
                                            type="submit"
                                            className="px-10 py-4 bg-gray-900 text-white font-black rounded-2xl hover:bg-indigo-600 transition-all shadow-xl active:scale-95 flex items-center gap-3"
                                        >
                                            <span>Submit Request</span>
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"></path></svg>
                                        </button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </section>

            {/* My Book Requests Status */}
            {myRequests.length > 0 && (
                <section className="mt-10 mb-16">
                    <div className="flex items-center gap-3 mb-6">
                        <h2 className="text-2xl font-bold text-gray-800 tracking-tight">My Book Requests</h2>
                        <div className="h-px bg-gray-200 flex-grow"></div>
                        <span className="text-sm font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">
                            {myRequests.length} request{myRequests.length > 1 ? 's' : ''}
                        </span>
                    </div>

                    <div className="space-y-3">
                        {myRequests.map(req => (
                            <div key={req.id} className="flex items-center justify-between bg-white border border-gray-100 rounded-2xl px-6 py-4 shadow-sm hover:shadow-md transition-all">
                                <div className="flex items-center gap-4">
                                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${req.status === 'approved' ? 'bg-green-100' :
                                        req.status === 'rejected' ? 'bg-red-100' : 'bg-yellow-100'
                                        }`}>
                                        {req.status === 'approved' && (
                                            <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                                        )}
                                        {req.status === 'rejected' && (
                                            <svg className="w-5 h-5 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                                        )}
                                        {req.status === 'pending' && (
                                            <svg className="w-5 h-5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                        )}
                                    </div>
                                    <div>
                                        <div className="font-bold text-gray-900">{req.bookTitle}</div>
                                        {req.bookAuthor && <div className="text-sm text-gray-500">{req.bookAuthor}</div>}
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <span className="text-xs text-gray-400">{new Date(req.submittedAt).toLocaleDateString()}</span>
                                    {req.status === 'pending' && (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-yellow-100 text-yellow-700">
                                            <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 animate-pulse"></span>Pending Review
                                        </span>
                                    )}
                                    {req.status === 'approved' && (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-green-100 text-green-700">
                                            <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>Approved ✓
                                        </span>
                                    )}
                                    {req.status === 'rejected' && (
                                        <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold bg-red-100 text-red-700">
                                            <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>Not Available
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
};

export default UserDashboard;
