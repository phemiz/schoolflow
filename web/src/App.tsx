import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from '@/components/theme-provider'
import Layout from '@/Layout'
import { AuthProvider } from '@/hooks/AuthProvider'

// --- Real Page Components ---
import Dashboard from '@/pages/Dashboard';
import Home from '@/pages/Home';
import Login from '@/pages/Login';
import AuditLogs from '@/pages/AuditLogs';
import UserList from '@/pages/users/UserList';

function App() {
    return (
        <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
            <BrowserRouter>
                <AuthProvider>
                    <Routes>
                        <Route path="/" element={<Home />} />
                        <Route path="/login" element={<Login />} />

                        {/* Protected App Interface */}
                        <Route
                            path="/*"
                            element={
                                <Layout>
                                    <Routes>
                                        <Route path="/dashboard" element={<Dashboard />} />
                                        <Route path="/users" element={<UserList />} />
                                        <Route path="/audit-logs" element={<AuditLogs />} />
                                        {/* Fallback to dashboard */}
                                        <Route path="*" element={<Dashboard />} />
                                    </Routes>
                                </Layout>
                            }
                        />
                    </Routes>
                </AuthProvider>
            </BrowserRouter>
        </ThemeProvider>
    )
}

export default App
