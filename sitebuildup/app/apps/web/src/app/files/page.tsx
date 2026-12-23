// @ts-nocheck
'use client';

import { useState, useEffect, useCallback } from 'react';
import {
  Upload,
  Search,
  Filter,
  Grid,
  List,
  FolderPlus,
  Download,
  Share2,
  Trash2,
  Eye,
  FileText,
  Image,
  Video,
  Music,
  Archive,
  File,
  Calendar,
  User,
  MessageCircle,
  ChevronDown,
  Plus,
  X,
  Check,
  AlertCircle,
  Star,
  Copy,
  ExternalLink
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import useUser from '@/utils/useUser';
import useUpload from '@/utils/useUpload';

export default function FilesPage() {
  const { data: user } = useUser();
  const queryClient = useQueryClient();
  const [upload, { loading: uploading }] = useUpload();

  // State
  const [view, setView] = useState('grid'); // grid or list
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFileType, setSelectedFileType] = useState('all');
  const [selectedProject, setSelectedProject] = useState('');
  const [currentFolder, setCurrentFolder] = useState('/');
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showCreateFolderModal, setShowCreateFolderModal] = useState(false);
  const [showFileModal, setShowFileModal] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  // Fetch projects for filter
  const { data: projects } = useQuery({
    queryKey: ['user-projects'],
    queryFn: async () => {
      const response = await fetch('/api/projects');
      if (!response.ok) throw new Error('Failed to fetch projects');
      return response.json();
    }
  });

  // Fetch files
  const { data: filesData, isLoading } = useQuery({
    queryKey: ['files', { 
      search: searchTerm, 
      fileType: selectedFileType, 
      projectId: selectedProject, 
      folder: currentFolder 
    }],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (selectedFileType !== 'all') params.append('fileType', selectedFileType);
      if (selectedProject) params.append('projectId', selectedProject);
      if (currentFolder) params.append('folder', currentFolder);
      
      const response = await fetch(`/api/files?${params}`);
      if (!response.ok) throw new Error('Failed to fetch files');
      return response.json();
    }
  });

  // Upload mutation
  const uploadMutation = useMutation({
    mutationFn: async (formData) => {
      const response = await fetch('/api/files', {
        method: 'POST',
        body: formData
      });
      if (!response.ok) throw new Error('Upload failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['files']);
      setShowUploadModal(false);
    }
  });

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (fileId) => {
      const response = await fetch(`/api/files/${fileId}`, {
        method: 'DELETE'
      });
      if (!response.ok) throw new Error('Delete failed');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['files']);
      setSelectedFiles([]);
    }
  });

  const files = filesData?.files || [];

  // File type icons
  const getFileIcon = (fileType, mimeType) => {
    switch (fileType) {
      case 'image':
        return <Image size={20} className="text-green-400" />;
      case 'video':
        return <Video size={20} className="text-red-400" />;
      case 'audio':
        return <Music size={20} className="text-purple-400" />;
      case 'pdf':
        return <FileText size={20} className="text-red-500" />;
      default:
        if (mimeType?.includes('zip') || mimeType?.includes('archive')) {
          return <Archive size={20} className="text-yellow-400" />;
        }
        return <File size={20} className="text-blue-400" />;
    }
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Format date
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Handle file upload
  const handleFileUpload = async (files, uploadData = {}) => {
    for (const file of files) {
      const formData = new FormData();
      formData.append('file', file);
      if (selectedProject) formData.append('projectId', selectedProject);
      if (currentFolder) formData.append('folderPath', currentFolder);
      if (uploadData.description) formData.append('description', uploadData.description);
      if (uploadData.isPublic) formData.append('isPublic', uploadData.isPublic);

      uploadMutation.mutate(formData);
    }
  };

  // Drag and drop handlers
  const handleDrag = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(Array.from(e.dataTransfer.files));
    }
  }, []);

  // File selection
  const toggleFileSelection = (fileId) => {
    setSelectedFiles(prev => 
      prev.includes(fileId) 
        ? prev.filter(id => id !== fileId)
        : [...prev, fileId]
    );
  };

  const isFileSelected = (fileId) => selectedFiles.includes(fileId);

  return (
    <div className="min-h-screen bg-linear-to-br from-[#050510] via-[#0f0f25] to-[#1a0d30] pt-20">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">File Manager</h1>
            <p className="text-white/60">
              Organize, share, and collaborate on your project files
            </p>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={() => setShowCreateFolderModal(true)}
              className="flex items-center space-x-2 backdrop-blur-xl bg-white/10 border border-white/20 text-white px-4 py-2 rounded-lg hover:bg-white/20 transition-all duration-200"
            >
              <FolderPlus size={16} />
              <span>New Folder</span>
            </button>
            <button
              onClick={() => setShowUploadModal(true)}
              className="flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-2 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
            >
              <Upload size={16} />
              <span>Upload Files</span>
            </button>
          </div>
        </div>

        {/* Filters and Search */}
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            {/* Search */}
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-white/40" />
              <input
                type="text"
                placeholder="Search files..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-lg pl-10 pr-4 py-2 text-white placeholder-white/40 focus:outline-hidden focus:border-[#9333EA] transition-colors"
              />
            </div>

            {/* File Type Filter */}
            <select
              value={selectedFileType}
              onChange={(e) => setSelectedFileType(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-hidden focus:border-[#9333EA] transition-colors"
            >
              <option value="all">All Types</option>
              <option value="image">Images</option>
              <option value="video">Videos</option>
              <option value="audio">Audio</option>
              <option value="pdf">PDFs</option>
              <option value="document">Documents</option>
            </select>

            {/* Project Filter */}
            <select
              value={selectedProject}
              onChange={(e) => setSelectedProject(e.target.value)}
              className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white focus:outline-hidden focus:border-[#9333EA] transition-colors"
            >
              <option value="">All Projects</option>
              {projects?.projects?.map(project => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>

            {/* View Toggle */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setView('grid')}
                className={`p-2 rounded-lg transition-colors ${
                  view === 'grid' 
                    ? 'bg-[#9333EA] text-white' 
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                }`}
              >
                <Grid size={16} />
              </button>
              <button
                onClick={() => setView('list')}
                className={`p-2 rounded-lg transition-colors ${
                  view === 'list' 
                    ? 'bg-[#9333EA] text-white' 
                    : 'bg-white/5 text-white/60 hover:bg-white/10'
                }`}
              >
                <List size={16} />
              </button>
            </div>
          </div>

          {/* Selected Files Actions */}
          {selectedFiles.length > 0 && (
            <div className="flex items-center justify-between bg-[#9333EA]/20 border border-[#9333EA]/30 rounded-lg p-3">
              <span className="text-white text-sm">
                {selectedFiles.length} file{selectedFiles.length > 1 ? 's' : ''} selected
              </span>
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => {
                    selectedFiles.forEach(fileId => deleteMutation.mutate(fileId));
                  }}
                  className="flex items-center space-x-1 bg-red-500/20 border border-red-500/30 text-red-400 px-3 py-1 rounded-lg text-sm hover:bg-red-500/30 transition-colors"
                >
                  <Trash2 size={14} />
                  <span>Delete</span>
                </button>
                <button
                  onClick={() => setSelectedFiles([])}
                  className="text-white/60 hover:text-white"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Files Display */}
        <div 
          className={`backdrop-blur-xl bg-white/10 border border-white/20 rounded-xl p-6 min-h-[400px] ${
            dragActive ? 'border-[#9333EA] border-2 bg-[#9333EA]/10' : ''
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          {isLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-2 border-[#9333EA] border-t-transparent"></div>
            </div>
          ) : files.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <Upload size={48} className="text-white/40 mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">No files found</h3>
              <p className="text-white/60 mb-4">
                {searchTerm || selectedFileType !== 'all' || selectedProject
                  ? 'Try adjusting your filters or search terms'
                  : 'Upload your first file or drag and drop files here'}
              </p>
              <button
                onClick={() => setShowUploadModal(true)}
                className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-2 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
              >
                Upload Files
              </button>
            </div>
          ) : (
            <>
              {view === 'grid' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {files.map((file) => (
                    <div
                      key={file.id}
                      className={`group relative backdrop-blur-xl bg-white/5 border rounded-xl p-4 hover:bg-white/10 transition-all duration-200 cursor-pointer ${
                        isFileSelected(file.id) ? 'border-[#9333EA] bg-[#9333EA]/10' : 'border-white/10'
                      }`}
                      onClick={() => {
                        setSelectedFile(file);
                        setShowFileModal(true);
                      }}
                    >
                      {/* Selection Checkbox */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFileSelection(file.id);
                        }}
                        className={`absolute top-2 right-2 w-5 h-5 rounded-sm border-2 flex items-center justify-center transition-colors ${
                          isFileSelected(file.id)
                            ? 'bg-[#9333EA] border-[#9333EA]'
                            : 'border-white/20 hover:border-white/40'
                        }`}
                      >
                        {isFileSelected(file.id) && <Check size={12} className="text-white" />}
                      </button>

                      {/* File Preview */}
                      <div className="flex items-center justify-center h-16 mb-3">
                        {file.file_type === 'image' ? (
                          <img
                            src={file.file_url}
                            alt={file.original_name}
                            className="w-full h-full object-cover rounded-lg"
                          />
                        ) : (
                          getFileIcon(file.file_type, file.mime_type)
                        )}
                      </div>

                      {/* File Info */}
                      <div className="space-y-2">
                        <h3 className="text-white font-medium text-sm truncate" title={file.original_name}>
                          {file.original_name}
                        </h3>
                        
                        <div className="flex items-center justify-between text-xs text-white/60">
                          <span>{formatFileSize(file.file_size)}</span>
                          <span>{file.comment_count > 0 && (
                            <span className="flex items-center space-x-1">
                              <MessageCircle size={12} />
                              <span>{file.comment_count}</span>
                            </span>
                          )}</span>
                        </div>

                        <div className="flex items-center space-x-2 text-xs text-white/40">
                          <User size={12} />
                          <span className="truncate">{file.uploaded_by_name}</span>
                        </div>

                        <div className="flex items-center space-x-2 text-xs text-white/40">
                          <Calendar size={12} />
                          <span>{formatDate(file.created_at)}</span>
                        </div>

                        {file.project_name && (
                          <div className="bg-[#9333EA]/20 text-[#9333EA] px-2 py-1 rounded-sm text-xs truncate">
                            {file.project_name}
                          </div>
                        )}
                      </div>

                      {/* Quick Actions */}
                      <div className="absolute inset-0 bg-black/80 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-3">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(file.file_url, '_blank');
                          }}
                          className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-colors"
                          title="View"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const link = document.createElement('a');
                            link.href = file.file_url;
                            link.download = file.original_name;
                            link.click();
                          }}
                          className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-colors"
                          title="Download"
                        >
                          <Download size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(file.file_url);
                          }}
                          className="bg-white/20 hover:bg-white/30 text-white p-2 rounded-lg transition-colors"
                          title="Copy Link"
                        >
                          <Copy size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                /* List View */
                <div className="space-y-2">
                  {files.map((file) => (
                    <div
                      key={file.id}
                      className={`flex items-center space-x-4 p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer ${
                        isFileSelected(file.id) ? 'bg-[#9333EA]/10 border border-[#9333EA]/30' : ''
                      }`}
                      onClick={() => {
                        setSelectedFile(file);
                        setShowFileModal(true);
                      }}
                    >
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleFileSelection(file.id);
                        }}
                        className={`w-4 h-4 rounded-sm border-2 flex items-center justify-center transition-colors ${
                          isFileSelected(file.id)
                            ? 'bg-[#9333EA] border-[#9333EA]'
                            : 'border-white/20 hover:border-white/40'
                        }`}
                      >
                        {isFileSelected(file.id) && <Check size={10} className="text-white" />}
                      </button>

                      <div className="shrink-0">
                        {getFileIcon(file.file_type, file.mime_type)}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <h3 className="text-white font-medium truncate">{file.original_name}</h3>
                          {file.comment_count > 0 && (
                            <span className="flex items-center space-x-1 text-white/60 text-xs">
                              <MessageCircle size={12} />
                              <span>{file.comment_count}</span>
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-4 text-xs text-white/60 mt-1">
                          <span>{formatFileSize(file.file_size)}</span>
                          <span>{file.uploaded_by_name}</span>
                          <span>{formatDate(file.created_at)}</span>
                          {file.project_name && (
                            <span className="bg-[#9333EA]/20 text-[#9333EA] px-2 py-0.5 rounded-sm">
                              {file.project_name}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(file.file_url, '_blank');
                          }}
                          className="text-white/60 hover:text-white p-1"
                          title="View"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const link = document.createElement('a');
                            link.href = file.file_url;
                            link.download = file.original_name;
                            link.click();
                          }}
                          className="text-white/60 hover:text-white p-1"
                          title="Download"
                        >
                          <Download size={16} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigator.clipboard.writeText(file.file_url);
                          }}
                          className="text-white/60 hover:text-white p-1"
                          title="Copy Link"
                        >
                          <Copy size={16} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <UploadModal
          onClose={() => setShowUploadModal(false)}
          onUpload={handleFileUpload}
          selectedProject={selectedProject}
          projects={projects?.projects || []}
          isLoading={uploadMutation.isLoading}
        />
      )}

      {/* File Details Modal */}
      {showFileModal && selectedFile && (
        <FileDetailsModal
          file={selectedFile}
          onClose={() => {
            setShowFileModal(false);
            setSelectedFile(null);
          }}
          onDelete={(fileId) => {
            deleteMutation.mutate(fileId);
            setShowFileModal(false);
            setSelectedFile(null);
          }}
        />
      )}
    </div>
  );
}

// Upload Modal Component
function UploadModal({ onClose, onUpload, selectedProject, projects, isLoading }) {
  const [files, setFiles] = useState([]);
  const [description, setDescription] = useState('');
  const [projectId, setProjectId] = useState(selectedProject);
  const [isPublic, setIsPublic] = useState(false);

  const handleFileSelect = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setFiles(selectedFiles);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (files.length === 0) return;

    onUpload(files, {
      description,
      projectId,
      isPublic
    });
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl p-6 w-full max-w-lg">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Upload Files</h2>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Select Files
            </label>
            <input
              type="file"
              multiple
              onChange={handleFileSelect}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-[#9333EA] file:text-white file:cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Project (Optional)
            </label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white"
            >
              <option value="">No Project</option>
              {projects.map(project => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Description (Optional)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-white/40 resize-none"
              rows={3}
              placeholder="Add a description for these files..."
            />
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="isPublic"
              checked={isPublic}
              onChange={(e) => setIsPublic(e.target.checked)}
              className="rounded-sm border-white/20"
            />
            <label htmlFor="isPublic" className="text-sm text-white">
              Make files public
            </label>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-white/80 hover:text-white"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={files.length === 0 || isLoading}
              className="bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-6 py-2 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200 disabled:opacity-50"
            >
              {isLoading ? 'Uploading...' : 'Upload Files'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// File Details Modal Component
function FileDetailsModal({ file, onClose, onDelete }) {
  const [activeTab, setActiveTab] = useState('details');
  const [comment, setComment] = useState('');
  const [commentType, setCommentType] = useState('comment');

  const { data: fileDetails } = useQuery({
    queryKey: ['file-details', file.id],
    queryFn: async () => {
      const response = await fetch(`/api/files/${file.id}`);
      if (!response.ok) throw new Error('Failed to fetch file details');
      return response.json();
    }
  });

  const addCommentMutation = useMutation({
    mutationFn: async ({ comment, comment_type }) => {
      const response = await fetch(`/api/files/${file.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ comment, comment_type })
      });
      if (!response.ok) throw new Error('Failed to add comment');
      return response.json();
    },
    onSuccess: () => {
      setComment('');
      // Refetch file details
    }
  });

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    
    addCommentMutation.mutate({
      comment: comment.trim(),
      comment_type: commentType
    });
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <h2 className="text-xl font-bold text-white truncate">{file.original_name}</h2>
          <button
            onClick={onClose}
            className="text-white/60 hover:text-white"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex h-[calc(90vh-5rem)]">
          {/* File Preview */}
          <div className="flex-1 p-6 border-r border-white/10">
            <div className="h-full flex items-center justify-center bg-white/5 rounded-lg">
              {file.file_type === 'image' ? (
                <img
                  src={file.file_url}
                  alt={file.original_name}
                  className="max-w-full max-h-full object-contain rounded-lg"
                />
              ) : file.file_type === 'video' ? (
                <video
                  src={file.file_url}
                  controls
                  className="max-w-full max-h-full rounded-lg"
                />
              ) : file.file_type === 'audio' ? (
                <audio src={file.file_url} controls className="w-full" />
              ) : file.file_type === 'pdf' ? (
                <iframe
                  src={file.file_url}
                  className="w-full h-full rounded-lg"
                  title={file.original_name}
                />
              ) : (
                <div className="text-center">
                  <File size={64} className="text-white/40 mx-auto mb-4" />
                  <p className="text-white/60 mb-4">Preview not available</p>
                  <a
                    href={file.file_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-2 bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white px-4 py-2 rounded-lg hover:from-[#7C3AED] hover:to-[#3730A3] transition-all duration-200"
                  >
                    <ExternalLink size={16} />
                    <span>Open File</span>
                  </a>
                </div>
              )}
            </div>
          </div>

          {/* File Details & Comments */}
          <div className="w-96 flex flex-col">
            {/* Tabs */}
            <div className="flex border-b border-white/10">
              <button
                onClick={() => setActiveTab('details')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === 'details'
                    ? 'text-white border-b-2 border-[#9333EA]'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Details
              </button>
              <button
                onClick={() => setActiveTab('comments')}
                className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                  activeTab === 'comments'
                    ? 'text-white border-b-2 border-[#9333EA]'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                Comments ({fileDetails?.comments?.length || 0})
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {activeTab === 'details' ? (
                <div className="space-y-4">
                  {/* File Info */}
                  <div>
                    <h3 className="text-sm font-medium text-white mb-2">File Information</h3>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-white/60">Size:</span>
                        <span className="text-white">{formatFileSize(file.file_size)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/60">Type:</span>
                        <span className="text-white">{file.mime_type}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/60">Uploaded:</span>
                        <span className="text-white">{formatDate(file.created_at)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-white/60">By:</span>
                        <span className="text-white">{file.uploaded_by_name}</span>
                      </div>
                      {file.project_name && (
                        <div className="flex justify-between">
                          <span className="text-white/60">Project:</span>
                          <span className="text-white">{file.project_name}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div>
                    <h3 className="text-sm font-medium text-white mb-2">Actions</h3>
                    <div className="space-y-2">
                      <a
                        href={file.file_url}
                        download={file.original_name}
                        className="flex items-center space-x-2 w-full bg-white/5 hover:bg-white/10 text-white px-3 py-2 rounded-lg transition-colors"
                      >
                        <Download size={16} />
                        <span>Download</span>
                      </a>
                      <button
                        onClick={() => navigator.clipboard.writeText(file.file_url)}
                        className="flex items-center space-x-2 w-full bg-white/5 hover:bg-white/10 text-white px-3 py-2 rounded-lg transition-colors"
                      >
                        <Copy size={16} />
                        <span>Copy Link</span>
                      </button>
                      <button
                        onClick={() => onDelete(file.id)}
                        className="flex items-center space-x-2 w-full bg-red-500/20 hover:bg-red-500/30 text-red-400 px-3 py-2 rounded-lg transition-colors"
                      >
                        <Trash2 size={16} />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  {/* Add Comment Form */}
                  <form onSubmit={handleAddComment} className="space-y-3">
                    <div>
                      <select
                        value={commentType}
                        onChange={(e) => setCommentType(e.target.value)}
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white text-sm"
                      >
                        <option value="comment">Comment</option>
                        <option value="approval">Approve</option>
                        <option value="rejection">Request Changes</option>
                        <option value="revision">Revision Note</option>
                      </select>
                    </div>
                    <div>
                      <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder={
                          commentType === 'approval' ? 'Looks great! Ready to proceed.' :
                          commentType === 'rejection' ? 'Please make the following changes...' :
                          'Add your comment...'
                        }
                        className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-white placeholder-white/40 resize-none text-sm"
                        rows={3}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={!comment.trim() || addCommentMutation.isLoading}
                      className={`w-full px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                        commentType === 'approval'
                          ? 'bg-green-500/20 border border-green-500/30 text-green-400 hover:bg-green-500/30'
                          : commentType === 'rejection'
                          ? 'bg-red-500/20 border border-red-500/30 text-red-400 hover:bg-red-500/30'
                          : 'bg-linear-to-r from-[#9333EA] to-[#4F46E5] text-white hover:from-[#7C3AED] hover:to-[#3730A3]'
                      } disabled:opacity-50`}
                    >
                      {addCommentMutation.isLoading 
                        ? 'Adding...' 
                        : commentType === 'approval' 
                        ? 'Approve' 
                        : commentType === 'rejection'
                        ? 'Request Changes'
                        : 'Add Comment'
                      }
                    </button>
                  </form>

                  {/* Comments List */}
                  <div className="space-y-3">
                    {fileDetails?.comments?.map((comment) => (
                      <div key={comment.id} className="bg-white/5 rounded-lg p-3">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center space-x-2">
                            <span className="text-white font-medium text-sm">{comment.user_name}</span>
                            <span className={`px-2 py-0.5 rounded-sm text-xs ${
                              comment.comment_type === 'approval'
                                ? 'bg-green-500/20 text-green-400'
                                : comment.comment_type === 'rejection'
                                ? 'bg-red-500/20 text-red-400'
                                : comment.comment_type === 'revision'
                                ? 'bg-yellow-500/20 text-yellow-400'
                                : 'bg-blue-500/20 text-blue-400'
                            }`}>
                              {comment.comment_type}
                            </span>
                          </div>
                          <span className="text-white/40 text-xs">{formatDate(comment.created_at)}</span>
                        </div>
                        <p className="text-white/80 text-sm">{comment.comment}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}