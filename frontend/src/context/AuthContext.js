import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
};

// Configure axios defaults
const API = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const AuthProvider = ({ children }) => {
  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedStudent = localStorage.getItem('student');
    const token = localStorage.getItem('token');
    if (storedStudent && token) {
      setStudent(JSON.parse(storedStudent));
    }
    setLoading(false);
  }, []);

  const register = async (name, email, password) => {
    const { data } = await API.post('/register', { name, email, password });
    if (data.success) {
      localStorage.setItem('token', data.data.token);
      localStorage.setItem('student', JSON.stringify(data.data));
      setStudent(data.data);
    }
    return data;
  };

  const login = async (email, password) => {
    const { data } = await API.post('/login', { email, password });
    if (data.success) {
      localStorage.setItem('token', data.data.token);
      localStorage.setItem('student', JSON.stringify(data.data));
      setStudent(data.data);
    }
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('student');
    setStudent(null);
  };

  return (
    <AuthContext.Provider value={{ student, loading, register, login, logout, API }}>
      {children}
    </AuthContext.Provider>
  );
};

export { API };
