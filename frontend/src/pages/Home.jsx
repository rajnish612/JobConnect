import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Home = () => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-gray-900 mb-6">
            Connect Talent with Opportunity
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            JobConnect brings together skilled developers and innovative companies. 
            Showcase your projects, find top talent, and build the future together.
          </p>
          
          {!user && (
            <div className="flex justify-center space-x-4">
              <Link
                to="/register"
                className="bg-blue-600 text-white px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-700 transition"
              >
                Get Started
              </Link>
              <Link
                to="/browse"
                className="border border-blue-600 text-blue-600 px-8 py-3 rounded-lg text-lg font-semibold hover:bg-blue-50 transition"
              >
                Browse Developers
              </Link>
            </div>
          )}
        </div>

        <div className="grid md:grid-cols-2 gap-12 mb-16">
          <div className="text-center">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">For Job Seekers</h3>
            <p className="text-gray-600 mb-6">
              Create your profile, showcase your projects, and get discovered by top recruiters looking for your skills.
            </p>
            <ul className="text-left text-gray-600 space-y-2">
              <li>✓ Build a comprehensive developer profile</li>
              <li>✓ Showcase your projects and skills</li>
              <li>✓ Get contacted by interested recruiters</li>
              <li>✓ Upload your resume and portfolio</li>
            </ul>
          </div>

          <div className="text-center">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-4">For Recruiters</h3>
            <p className="text-gray-600 mb-6">
              Find the perfect developers for your team. Search by skills, experience, and location to discover top talent.
            </p>
            <ul className="text-left text-gray-600 space-y-2">
              <li>✓ Search developers by specific skills</li>
              <li>✓ View detailed profiles and projects</li>
              <li>✓ Filter by experience and location</li>
              <li>✓ Direct contact with candidates</li>
            </ul>
          </div>
        </div>

        {user && (
          <div className="text-center bg-white p-8 rounded-lg shadow-md">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              Welcome back, {user.email}!
            </h2>
            <p className="text-gray-600 mb-6">
              {user.role === 'jobseeker' 
                ? 'Ready to showcase your skills and get discovered?'
                : 'Ready to find your next great hire?'
              }
            </p>
            <div className="flex justify-center space-x-4">
              {user.role === 'jobseeker' ? (
                <>
                  <Link
                    to="/profile"
                    className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Update Profile
                  </Link>
                  <Link
                    to="/projects"
                    className="border border-blue-600 text-blue-600 px-6 py-2 rounded-lg hover:bg-blue-50 transition"
                  >
                    Manage Projects
                  </Link>
                </>
              ) : (
                <Link
                  to="/browse"
                  className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 transition"
                >
                  Browse Developers
                </Link>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;