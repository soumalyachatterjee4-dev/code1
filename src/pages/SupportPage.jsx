import { useState, useEffect } from 'react';
import { 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  limit, 
  startAfter, 
  where, 
  getDocs, 
  doc, 
  updateDoc, 
  serverTimestamp,
  onSnapshot 
} from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, db } from '../lib/firebase';
import { 
  MessageSquare, 
  Phone, 
  User, 
  Clock, 
  Filter, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  X, 
  Send, 
  Copy, 
  Calendar,
  AlertCircle,
  CheckCircle,
  Eye,
  EyeOff
} from 'lucide-react';
import { useIsAdmin } from '../hooks/useIsAdmin';
import Toast from '../components/Toast';

export default function SupportPage() {
  // Authentication state
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const isAdmin = useIsAdmin();
  
  // Authentication effect
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setAuthLoading(false);
    });
    
    return () => unsubscribe();
  }, []);
  
  // Form state
  const [form, setForm] = useState({
    name: '',
    mobile: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);

  // Tickets state
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [lastDoc, setLastDoc] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  
  // Filters
  const [filters, setFilters] = useState({
    status: 'all', // all, open, closed
    search: '',
    dateFrom: '',
    dateTo: ''
  });

  // Detail panel
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [notes, setNotes] = useState([]);
  const [newNote, setNewNote] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  // Toast
  const [toast, setToast] = useState(null);

  // Load tickets
  const loadTickets = async (isNext = false) => {
    setLoading(true);
    try {
      let q = query(
        collection(db, 'supportTickets'),
        orderBy('createdAt', 'desc'),
        limit(10)
      );

      // Apply filters
      if (filters.status !== 'all') {
        q = query(q, where('status', '==', filters.status));
      }

      if (isNext && lastDoc) {
        q = query(q, startAfter(lastDoc));
      }

      const snapshot = await getDocs(q);
      const ticketList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate()
      }));

      // Apply client-side search (could be moved to server-side)
      const filteredTickets = ticketList.filter(ticket => {
        if (filters.search) {
          const searchLower = filters.search.toLowerCase();
          return ticket.name?.toLowerCase().includes(searchLower) ||
                 ticket.mobile?.includes(filters.search);
        }
        return true;
      });

      if (isNext) {
        setTickets(prev => [...prev, ...filteredTickets]);
      } else {
        setTickets(filteredTickets);
      }

      setLastDoc(snapshot.docs[snapshot.docs.length - 1]);
      setHasMore(snapshot.docs.length === 10);
    } catch (error) {
      console.error('Error loading tickets:', error);
      showToast('Failed to load tickets', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Load ticket notes
  const loadNotes = async (ticketId) => {
    try {
      const notesRef = collection(db, 'supportTickets', ticketId, 'notes');
      const q = query(notesRef, orderBy('createdAt', 'asc'));
      const snapshot = await getDocs(q);
      const notesList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate()
      }));
      setNotes(notesList);
    } catch (error) {
      console.error('Error loading notes:', error);
    }
  };

  // Create ticket
  const createTicket = async (e) => {
    e.preventDefault();
    if (!form.name || !form.mobile || !form.message) {
      showToast('Please fill all fields', 'error');
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'supportTickets'), {
        name: form.name.trim(),
        mobile: form.mobile.trim(),
        message: form.message.trim(),
        status: 'open',
        priority: 'normal',
        createdAt: serverTimestamp(),
        createdBy: user?.uid || 'guest'
      });

      setForm({ name: '', mobile: '', message: '' });
      showToast('Support ticket created successfully!', 'success');
      loadTickets(); // Refresh list
    } catch (error) {
      console.error('Error creating ticket:', error);
      showToast('Failed to create ticket', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  // Update ticket status
  const updateTicketStatus = async (ticketId, newStatus) => {
    try {
      await updateDoc(doc(db, 'supportTickets', ticketId), {
        status: newStatus,
        updatedAt: serverTimestamp()
      });
      
      // Update local state
      setTickets(prev => prev.map(ticket => 
        ticket.id === ticketId ? { ...ticket, status: newStatus } : ticket
      ));
      
      if (selectedTicket?.id === ticketId) {
        setSelectedTicket(prev => ({ ...prev, status: newStatus }));
      }

      showToast(`Ticket ${newStatus}`, 'success');
    } catch (error) {
      console.error('Error updating ticket status:', error);
      showToast('Failed to update ticket', 'error');
    }
  };

  // Add note
  const addNote = async () => {
    if (!newNote.trim() || !selectedTicket) return;

    setAddingNote(true);
    try {
      const notesRef = collection(db, 'supportTickets', selectedTicket.id, 'notes');
      await addDoc(notesRef, {
        text: newNote.trim(),
        authorUid: user.uid,
        authorName: user.displayName || user.email,
        createdAt: serverTimestamp()
      });

      setNewNote('');
      loadNotes(selectedTicket.id); // Refresh notes
      showToast('Note added', 'success');
    } catch (error) {
      console.error('Error adding note:', error);
      showToast('Failed to add note', 'error');
    } finally {
      setAddingNote(false);
    }
  };

  // Copy to clipboard
  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    showToast('Copied to clipboard', 'success');
  };

  // Show toast
  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  // Effects
  useEffect(() => {
    if (isAdmin) {
      loadTickets();
    }
  }, [isAdmin, filters.status]);

  useEffect(() => {
    if (selectedTicket) {
      loadNotes(selectedTicket.id);
    }
  }, [selectedTicket]);

  // Apply search and date filters
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isAdmin) {
        loadTickets();
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [filters.search]);

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-64 bg-black min-h-screen">
        <div className="text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-white mb-2">Access Denied</h3>
          <p className="text-gray-400">You need admin privileges to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6 bg-black min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-white">Support Center</h1>
          <p className="text-gray-300 mt-1">Manage customer support tickets and inquiries</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Create Ticket Form */}
        <div className="lg:col-span-1">
          <div className="bg-gray-900 rounded-2xl border border-gray-700 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center">
                <Plus className="w-5 h-5 text-white" />
              </div>
              <h2 className="text-xl font-semibold text-white">New Ticket</h2>
            </div>

            <form onSubmit={createTicket} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <User className="w-4 h-4 inline mr-1" />
                  Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <Phone className="w-4 h-4 inline mr-1" />
                  Mobile *
                </label>
                <input
                  type="tel"
                  value={form.mobile}
                  onChange={(e) => setForm(prev => ({ ...prev, mobile: e.target.value }))}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
                  placeholder="+91 XXXXX XXXXX"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <MessageSquare className="w-4 h-4 inline mr-1" />
                  Message *
                </label>
                <textarea
                  value={form.message}
                  onChange={(e) => setForm(prev => ({ ...prev, message: e.target.value }))}
                  rows={4}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none placeholder-gray-400"
                  placeholder="Describe your issue or inquiry..."
                  required
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 transition-colors"
              >
                {submitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Create Ticket
                  </>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Tickets List */}
        <div className="lg:col-span-3">
          <div className="bg-gray-900 rounded-2xl border border-gray-700 shadow-sm">
            {/* Filters */}
            <div className="p-6 border-b border-gray-700">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <div className="relative">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Search by name or mobile..."
                      value={filters.search}
                      onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                      className="w-full pl-10 pr-4 py-2 bg-gray-800 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
                    />
                  </div>
                </div>

                <div className="flex gap-3">
                  <select
                    value={filters.status}
                    onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                    className="px-3 py-2 bg-gray-800 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All Status</option>
                    <option value="open">Open</option>
                    <option value="closed">Closed</option>
                  </select>

                  <input
                    type="date"
                    value={filters.dateFrom}
                    onChange={(e) => setFilters(prev => ({ ...prev, dateFrom: e.target.value }))}
                    className="px-3 py-2 bg-gray-800 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="From"
                  />
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              {loading ? (
                <div className="p-8">
                  <div className="space-y-4">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="animate-pulse flex space-x-4 p-4">
                        <div className="rounded-full bg-gray-200 h-10 w-10"></div>
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : tickets.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-white mb-2">No Support Tickets</h3>
                  <p className="text-gray-400">No tickets found matching your criteria.</p>
                </div>
              ) : (
                <table className="min-w-full divide-y divide-gray-700">
                  <thead className="bg-gray-800">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Customer
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Message
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Created
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-gray-900 divide-y divide-gray-700">
                    {tickets.map((ticket) => (
                      <tr 
                        key={ticket.id} 
                        className="hover:bg-gray-800 cursor-pointer"
                        onClick={() => setSelectedTicket(ticket)}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-white">{ticket.name}</div>
                            <div className="text-sm text-gray-400 flex items-center gap-1">
                              <Phone className="w-3 h-3" />
                              {ticket.mobile}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  copyToClipboard(ticket.mobile);
                                }}
                                className="ml-1 p-1 hover:bg-gray-700 rounded"
                              >
                                <Copy className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-white max-w-xs truncate">
                            {ticket.message}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                            ticket.status === 'open' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-gray-100 text-gray-800'
                          }`}>
                            {ticket.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                          {ticket.createdAt?.toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedTicket(ticket);
                            }}
                            className="text-blue-400 hover:text-blue-300"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>

            {/* Pagination */}
            {tickets.length > 0 && (
              <div className="px-6 py-3 border-t border-gray-700 flex justify-between items-center">
                <div className="text-sm text-gray-300">
                  Showing {tickets.length} tickets
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => loadTickets(false)}
                    disabled={loading}
                    className="px-3 py-1 border border-gray-600 text-gray-300 rounded hover:bg-gray-800 disabled:opacity-50"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => loadTickets(true)}
                    disabled={loading || !hasMore}
                    className="px-3 py-1 border border-gray-600 text-gray-300 rounded hover:bg-gray-800 disabled:opacity-50"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Detail Panel */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-900">
              <h3 className="text-lg font-semibold text-white">Ticket Details</h3>
              <button
                onClick={() => setSelectedTicket(null)}
                className="p-2 hover:bg-gray-800 rounded-full text-gray-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto max-h-[70vh] space-y-6 bg-gray-900">
              {/* Ticket Info */}
              <div className="bg-gray-800 rounded-lg p-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-400">Customer</label>
                    <p className="text-white">{selectedTicket.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-400">Mobile</label>
                    <p className="text-white">{selectedTicket.mobile}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-400">Status</label>
                    <div className="flex items-center gap-2 mt-1">
                      <select
                        value={selectedTicket.status}
                        onChange={(e) => updateTicketStatus(selectedTicket.id, e.target.value)}
                        className="px-2 py-1 bg-gray-700 border border-gray-600 text-white rounded text-sm"
                      >
                        <option value="open">Open</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-400">Created</label>
                    <p className="text-white">{selectedTicket.createdAt?.toLocaleString()}</p>
                  </div>
                </div>
              </div>

              {/* Message */}
              <div>
                <label className="text-sm font-medium text-gray-400">Message</label>
                <div className="mt-2 p-4 bg-gray-800 rounded-lg">
                  <p className="text-white whitespace-pre-wrap">{selectedTicket.message}</p>
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="text-sm font-medium text-gray-400 mb-3 block">Admin Notes</label>
                <div className="space-y-3 max-h-40 overflow-y-auto">
                  {notes.map((note) => (
                    <div key={note.id} className="bg-gray-800 rounded-lg p-3">
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-sm font-medium text-white">{note.authorName}</span>
                        <span className="text-xs text-gray-400">{note.createdAt?.toLocaleString()}</span>
                      </div>
                      <p className="text-gray-300 text-sm">{note.text}</p>
                    </div>
                  ))}
                </div>

                {/* Add Note */}
                <div className="mt-4 flex gap-2">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder="Add a note..."
                    className="flex-1 px-3 py-2 bg-gray-800 border border-gray-600 text-white rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent placeholder-gray-400"
                    onKeyPress={(e) => e.key === 'Enter' && addNote()}
                  />
                  <button
                    onClick={addNote}
                    disabled={addingNote || !newNote.trim()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center gap-2"
                  >
                    {addingNote ? (
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <Toast 
          message={toast.message} 
          type={toast.type} 
          onClose={() => setToast(null)} 
        />
      )}
    </div>
  );
}
