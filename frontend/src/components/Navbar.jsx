import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-blue-600 text-white shadow-lg">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <Link to="/" className="text-xl font-bold">
            JobConnect
          </Link>
          
          <div className="flex items-center space-x-4">
            {user ? (
              <>
                <span className="text-sm">Welcome, {user.name || user.email}</span>
                {user.role === 'jobseeker' && (
                  <>
                    <Link to="/profile" className="hover:text-blue-200">Profile</Link>
                    <Link to="/projects" className="hover:text-blue-200">Projects</Link>
                  </>
                )}
                {user.role === 'recruiter' && (
                  <Link to="/browse" className="hover:text-blue-200">Browse Developers</Link>
                )}
                <Link to="/settings" className="hover:text-blue-200">Settings</Link>
                <button
                  onClick={logout}
                  className="bg-blue-700 hover:bg-blue-800 px-3 py-1 rounded"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-blue-200">Login</Link>
                <Link to="/register" className="bg-blue-700 hover:bg-blue-800 px-3 py-1 rounded">
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;