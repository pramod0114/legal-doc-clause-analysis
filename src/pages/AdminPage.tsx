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
      <div className="bg-white p-6 sm:p-7 rounded-2xl border border-slate-200/80 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-2xl bg-[#ede9fe] text-[#6355d8] flex items-center justify-center font-bold border border-purple-100 shadow-2xs">
            <Shield className="w-5 h-5 stroke-[2.2]" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="w-2 h-2 rounded-full bg-[#6355d8]" />
              <span className="text-xs font-semibold text-slate-500">Platform Governance</span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Administration & System Permissions</h1>
            <p className="text-xs text-slate-500 mt-0.5">Manage user authorization roles, legal taxonomy categories, and system policies</p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs font-semibold">
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'users' ? 'bg-[#6355d8] text-white shadow-2xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
            }`}
          >
            Users ({users.length})
          </button>
          <button
            onClick={() => setActiveTab('categories')}
            className={`px-4 py-2 rounded-xl transition-colors cursor-pointer ${
              activeTab === 'categories' ? 'bg-[#6355d8] text-white shadow-2xs' : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
            }`}
          >
            Taxonomy ({categories.length})
          </button>
        </div>
      </div>

      {/* TAB 1: USERS MANAGEMENT */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-2xs overflow-hidden space-y-0">
          <div className="p-4 bg-slate-50/70 border-b border-slate-200/80 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">User Authorization Registry</h2>
            <span className="text-xs font-medium text-slate-500">Active Users: <strong className="text-slate-700">{users.length}</strong></span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 text-slate-600 font-semibold text-[11px] border-b border-slate-200/80">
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
                  <tr key={u.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="p-3.5 font-bold text-slate-900">{u.name}</td>
                    <td className="p-3.5 text-slate-600 text-xs">{u.email}</td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        u.role === 'ADMIN' ? 'bg-[#ede9fe] text-[#6355d8] border-purple-200/80' : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                        u.status === 'ACTIVE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200/80' : 'bg-rose-50 text-rose-700 border-rose-200/80'
                      }`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleToggleUserStatus(u.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                          u.status === 'ACTIVE'
                            ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
                            : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {u.status === 'ACTIVE' ? 'Disable Account' : 'Enable Account'}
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
          <form onSubmit={handleAddCategory} className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-2xs space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="w-2 h-2 rounded-full bg-[#6355d8]" />
                <span className="text-xs font-semibold text-slate-500">Taxonomy Schemas</span>
              </div>
              <h2 className="text-sm font-bold text-slate-900">Add New Legal Clause Category</h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={newCatName}
                onChange={(e) => setNewCatName(e.target.value)}
                placeholder="Category Name (e.g., Indemnification, Non-Solicitation)..."
                className="px-3.5 py-2 bg-white border border-slate-200/90 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:border-[#6355d8]"
                required
              />

              <input
                type="text"
                value={newCatDesc}
                onChange={(e) => setNewCatDesc(e.target.value)}
                placeholder="Category Description & Purpose..."
                className="px-3.5 py-2 bg-white border border-slate-200/90 rounded-xl text-xs text-slate-800 focus:outline-hidden focus:border-[#6355d8]"
                required
              />
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={addingCat}
                className="bg-[#6355d8] hover:bg-[#5244ca] text-white px-4 py-2 rounded-xl text-xs font-semibold shadow-2xs flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <Plus className="w-4 h-4" />
                <span>Save Taxonomy Category</span>
              </button>
            </div>
          </form>

          {/* Categories Grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((c) => (
              <div key={c.id} className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-2xs space-y-1.5">
                <h3 className="font-bold text-[#6355d8] text-sm">{c.name}</h3>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">{c.description}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

