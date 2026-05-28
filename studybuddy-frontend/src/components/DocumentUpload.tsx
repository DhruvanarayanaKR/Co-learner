import React, { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { Upload, FileText, Loader } from 'lucide-react';
import axios from 'axios';

interface UploadedDocument {
  id: number;
  fileName: string;
  subject: string;
  fileType: string;
  processed: boolean;
  totalChunks: number;
  uploadedAt: string;
}

const DocumentUpload: React.FC = () => {
  const [files, setFiles] = useState<FileList | null>(null);
  const [subject, setSubject] = useState('');
  const [uploading, setUploading] = useState(false);
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);
  const [loading, setLoading] = useState(false);

  // Fetch user's documents
  const fetchDocuments = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/api/rag/documents');
      setDocuments(response.data.documents || []);
    } catch (error) {
      console.error('Failed to fetch documents:', error);
    } finally {
      setLoading(false);
    }
  };

  // Upload document
  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!files || files.length === 0) {
      toast.error('Please select a file');
      return;
    }

    if (!subject.trim()) {
      toast.error('Please enter a subject/topic');
      return;
    }

    setUploading(true);

    try {
      const formData = new FormData();
      formData.append('file', files[0]);
      formData.append('subject', subject);

      const response = await axios.post('/api/rag/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      toast.success('Document uploaded successfully!');
      setFiles(null);
      setSubject('');

      // Refresh documents list
      await fetchDocuments();
    } catch (error: any) {
      toast.error(
        error.response?.data?.error || 'Failed to upload document'
      );
    } finally {
      setUploading(false);
    }
  };

  // Delete document
  const handleDelete = async (documentId: number) => {
    if (!window.confirm('Delete this document?')) return;

    try {
      await axios.delete(`/api/rag/documents/${documentId}`);
      toast.success('Document deleted');
      await fetchDocuments();
    } catch (error) {
      toast.error('Failed to delete document');
    }
  };

  // Load documents on mount
  React.useEffect(() => {
    fetchDocuments();
  }, []);

  return (
    <div className="p-6 space-y-6">
      {/* Upload Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-2xl border border-blue-500/30 p-6"
      >
        <h2 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
          <Upload size={24} className="text-blue-400" />
          Upload Study Materials
        </h2>

        <form onSubmit={handleUpload} className="space-y-4">
          {/* File Input */}
          <div className="bg-dark-800/50 rounded-lg border-2 border-dashed border-blue-500/50 p-8 text-center cursor-pointer hover:border-blue-400 transition-colors">
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.gif"
              onChange={(e) => setFiles(e.target.files)}
              className="hidden"
              id="file-input"
            />
            <label htmlFor="file-input" className="cursor-pointer">
              <FileText size={48} className="mx-auto mb-4 text-blue-400 opacity-50" />
              <p className="text-gray-300 font-semibold mb-1">
                {files ? files[0].name : 'Click to upload or drag and drop'}
              </p>
              <p className="text-gray-500 text-sm">
                PDF or image files (max 10MB)
              </p>
            </label>
          </div>

          {/* Subject Input */}
          <div>
            <label className="block text-gray-300 mb-2 font-semibold">
              Subject/Topic
            </label>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., OS, DBMS, React, Chemistry"
              className="w-full bg-dark-700 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Upload Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            type="submit"
            disabled={uploading}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 disabled:opacity-50 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all"
          >
            {uploading ? (
              <>
                <Loader size={20} className="animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <Upload size={20} />
                Upload Document
              </>
            )}
          </motion.button>
        </form>
      </motion.div>

      {/* Documents List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white/5 rounded-2xl border border-white/10 p-6"
      >
        <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
          <FileText size={24} />
          Your Documents
        </h3>

        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader size={32} className="animate-spin text-blue-400" />
          </div>
        ) : documents.length === 0 ? (
          <p className="text-gray-400 text-center py-8">
            No documents uploaded yet. Upload your study materials to get started!
          </p>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => (
              <motion.div
                key={doc.id}
                className="flex items-center justify-between p-4 bg-dark-800 rounded-lg border border-gray-700 hover:border-blue-500 transition-colors"
              >
                <div className="flex-1">
                  <p className="text-white font-semibold">{doc.fileName}</p>
                  <p className="text-gray-400 text-sm">
                    Subject: {doc.subject} • {doc.totalChunks} chunks
                  </p>
                  <p className="text-gray-500 text-xs">
                    {doc.processed ? (
                      <span className="text-green-400">✓ Processing complete</span>
                    ) : (
                      <span className="text-yellow-400">⏳ Processing...</span>
                    )}
                  </p>
                </div>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => handleDelete(doc.id)}
                  className="px-4 py-2 bg-red-500/20 hover:bg-red-500/40 text-red-300 rounded-lg transition-colors"
                >
                  Delete
                </motion.button>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
};

export default DocumentUpload;

