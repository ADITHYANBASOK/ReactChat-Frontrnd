// frontend/src/pages/RegisterPage.jsx
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const API_URL = 'http://localhost:5000/api/auth';

const RegisterPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const { register, user } = useAuth();
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    if (user) navigate('/'); // Redirect if already logged in
  }, [user, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      setIsLoading(false);
      return;
    }
    
    try {
      const response = await axios.post(`${API_URL}/register`, {
        username: formData.username,
        email: formData.email,
        password: formData.password,
      });

      console.log('Registration successful:', response.data);

      // Store token in localStorage (optional)
    //   localStorage.setItem('token', response.data.token);

      // Redirect to login page
      navigate('/login');
    } catch (err) {
      const errorMessage = err.response?.data?.error || "Registration failed. Please try again.";
      setError(errorMessage);
      console.error("Registration error:", err);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', backgroundColor: '#f0f2f5' }}>
      <div style={{ padding: '40px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)', width: '400px', textAlign: 'center' }}>
        <h2 style={{ marginBottom: '24px', color: '#1c1e21' }}>Create an Account</h2>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <input
            type="text"
            name="username"
            placeholder="Username"
            value={formData.username}
            onChange={handleChange}
            required
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #dddfe2', fontSize: '16px' }}
            disabled={isLoading}
          />
          <input
            type="email"
            name="email"
            placeholder="Email"
            value={formData.email}
            onChange={handleChange}
            required
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #dddfe2', fontSize: '16px' }}
            disabled={isLoading}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            value={formData.password}
            onChange={handleChange}
            required
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #dddfe2', fontSize: '16px' }}
            disabled={isLoading}
          />
          <input
            type="password"
            name="confirmPassword"
            placeholder="Confirm Password"
            value={formData.confirmPassword}
            onChange={handleChange}
            required
            style={{ padding: '12px', borderRadius: '6px', border: '1px solid #dddfe2', fontSize: '16px' }}
            disabled={isLoading}
          />
          {error && <p style={{ color: 'red', margin: '0', backgroundColor: '#fee2e2', padding: '8px', borderRadius: '6px' }}>{error}</p>}
          <button 
            type="submit" 
            style={{ 
                padding: '12px', 
                borderRadius: '6px', 
                border: 'none', 
                backgroundColor: isLoading ? '#4d9988' : '#00a884', 
                color: 'white', 
                fontSize: '18px', 
                fontWeight: 'bold', 
                cursor: isLoading ? 'not-allowed' : 'pointer' 
            }}
            disabled={isLoading}
          >
            {isLoading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p style={{ marginTop: '20px', color: '#606770' }}>
          Already have an account? <Link to="/login" style={{ color: '#00a884', textDecoration: 'none' }}>Log In</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
