import React, { useEffect, useState } from 'react';
import {
  Shield,
  Users,
  Layers,
  Plus,
  Loader2
} from 'lucide-react';
import {
  fetchAdminUsersApi,
  toggleUserStatusApi,
  fetchCategoriesApi,
  createCategoryApi
} from '../services/api';
import { User, CategoryItem } from '../types';

export const AdminPage: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [newCatName, setNewCatName] = useState<string>('');
  const [newCatDesc, setNewCatDesc] = useState<string>('');
  const [addingCat, setAddingCat] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'users' | 'categories'>('users');

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const uList = await fetchAdminUsersApi();
      const cList = await fetchCategoriesApi();
      setUsers(uList);
      setCategories(cList);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleUserStatus = async (userId: string) => {
    try {
      await toggleUserStatusApi(userId);
      await loadAdminData();
    } catch (err: any) {
      alert(err.message || 'Status toggle failed.');
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName || !newCatDesc) return;
    setAddingCat(true);
    try {
      await createCategoryApi(newCatName, newCatDesc);
      setNewCatName('');
      setNewCatDesc('');
      await loadAdminData();
    } catch (err: any) {
      alert(err.message || 'Error adding category.');
    } finally {
      setAddingCat(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-slate-500 gap-2 font-mono text-xs font-bold">
        <Loader2 className="w-5 h-5 animate-spin text-blue-600" />
        <span>LOADING ADMIN SYSTEM REGISTRY...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 text-white p-6 rounded-xl shadow-md border border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center font-bold border border-blue-500/30">
            <Shield className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] text-slate-400 font-mono font-bold uppercase tracking-wider block mb-0.5">PLATFORM GOVERNANCE</span>
            <h1 className="text-xl font-bold">Administration & System Permissions</h1>
            <p className="text-xs text-slate-400">Manage user authorization roles, legal taxonomy categories, and system policies</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono font-bold">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
              activeTab === 'users' ? 'bg-blue-600 text-white shadow-2xs' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            USERS ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
              activeTab === 'categories' ? 'bg-blue-600 text-white shadow-2xs' : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            TAXONOMY ({categories.length})
          </button>
        </div>
      </div>

      {/* TAB 1: USERS MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden space-y-0">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">User Authorization Registry</h2>
            <span className="text-xs font-mono font-bold text-slate-500">ACTIVE USERS: {users.length}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-600 font-mono text-[10px] uppercase font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3.5">User Identity</th>
                  <th className="p-3.5">Email Address</th>
                  <th className="p-3.5">System Role</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right">Access Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800 font-sans">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-3.5 font-bold text-slate-900">{u.name}</td>
                    <td className="p-3.5 text-slate-600 font-mono text-[11px]">{u.email}</td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                        u.role === 'ADMIN' ? 'bg-amber-50 text-amber-900 border-amber-200' : 'bg-blue-50 text-blue-900 border-blue-200'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                        u.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-red-50 text-red-800 border-red-200'
                      }`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleToggleUserStatus(u.id)}
                        className={`px-3 py-1 rounded text-xs font-bold transition-colors cursor-pointer ${
                          u.status === 'ACTIVE'
                            ? 'bg-red-50 hover:bg-red-100 text-red-700 border border-red-200'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {u.status === 'ACTIVE' ? 'DISABLE ACCOUNT' : 'ENABLE ACCOUNT'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: CATEGORIES MANAGER */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          {/* Add Category Form */}
          <form onSubmit={handleAddCategory} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
            <span className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider block">TAXONOMY SCHEMAS</span>
            <h2 className="text-sm font-bold text-slate-900">Add New Legal Clause Category</h2>

            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Category Name (e.g., Indemnification, Non-Solicitation)..."
                className="p-2 bg-slate-50 border border-slate-300 rounded text-xs text-slate-800 font-mono"
                required
              />

              <input
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Category Description & Purpose..."
                className="p-2 bg-slate-50 border border-slate-300 rounded text-xs text-slate-800 font-mono"
                required
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={addingCat}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-xs font-bold shadow-2xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>SAVE TAXONOMY CATEGORY</span>
              </button>
            </div>
          </form>

          {/* Categories Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((c) => (
              <div key={c.id} className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-1.5">
                <h3 className="font-bold text-slate-900 text-sm font-mono text-blue-700">{c.name}</h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">{c.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

