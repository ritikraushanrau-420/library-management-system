import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import AuthContext from '../context/AuthContext';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="border-b border-gray-100/10 py-4 px-6 sticky top-0 z-50 backdrop-blur-xl bg-slate-900/40">
            <div className="container mx-auto flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <Link to="/" className="text-2xl font-black text-white tracking-tighter hover:text-indigo-400 transition-colors">
                        LIBRA<span className="text-indigo-400">CORE</span>
                    </Link>
                    <div className="hidden lg:flex items-center px-3 py-1 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
                        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest mr-2">Public Link:</span>
                        <span className="text-[10px] font-mono text-white/70">http://localhost:5173</span>
                    </div>
                </div>
                <div className="flex items-center gap-6">
                    {user ? (
                        <>
                            <div className="hidden md:flex flex-col items-end">
                                <span className="text-xs font-bold text-gray-400 uppercase tracking-widest leading-none mb-1">Authenticated as</span>
                                <span className="text-sm font-extrabold text-white">{user.username} <span className="text-indigo-400">({user.role})</span></span>
                            </div>
                            <button
                                onClick={handleLogout}
                                className="bg-white text-slate-900 px-5 py-2 rounded-xl text-sm font-bold hover:bg-indigo-400 hover:text-white transition-all shadow-lg active:scale-95"
                            >
                                Sign Out
                            </button>
                        </>
                    ) : (
                        <div className="flex items-center gap-4">
                            <Link to="/login" className="text-sm font-bold text-gray-300 hover:text-indigo-400 transition-colors">Login</Link>
                            <Link to="/register" className="bg-indigo-600 text-white px-5 py-2 rounded-xl text-sm font-bold hover:bg-slate-900 transition-all shadow-lg shadow-indigo-500/20">Get Started</Link>
                        </div>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
