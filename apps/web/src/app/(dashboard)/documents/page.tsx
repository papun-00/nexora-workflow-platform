'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';
import { api } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Modal } from '@/components/ui/modal';
import { Input } from '@/components/ui/input';
import {
  Files,
  UploadCloud,
  FolderPlus,
  Folder,
  FileText,
  Download,
  Trash2,
  HardDrive,
  Sparkles,
  FileCode,
  FileArchive,
  Image as ImageIcon,
} from 'lucide-react';

export default function DocumentsPage() {
  const { currentWorkspace } = useAuth();
  const [data, setData] = useState<{ files: any[]; folders: any[] }>({ files: [], folders: [] });
  const [isUploading, setIsUploading] = useState(false);
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [folderName, setFolderName] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!currentWorkspace?.id) return;
    loadFiles();
  }, [currentWorkspace]);

  const loadFiles = async () => {
    setIsLoading(true);
    try {
      const res = await api.get(`/workspaces/${currentWorkspace?.id}/files`);
      setData(res);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentWorkspace) return;

    const formData = new FormData();
    formData.append('file', file);

    setIsUploading(true);
    try {
      await api.post(`/workspaces/${currentWorkspace.id}/files/upload`, formData);
      loadFiles();
    } catch (err: any) {
      alert(err.message || 'File upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleCreateFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderName.trim() || !currentWorkspace) return;

    try {
      await api.post(`/workspaces/${currentWorkspace.id}/files/folders`, {
        name: folderName.trim(),
      });
      setIsFolderModalOpen(false);
      setFolderName('');
      loadFiles();
    } catch (err: any) {
      alert(err.message || 'Failed to create folder');
    }
  };

  const handleDeleteFile = async (fileId: string) => {
    if (!confirm('Are you sure you want to permanently delete this document?')) return;
    try {
      await api.delete(`/workspaces/${currentWorkspace?.id}/files/${fileId}`);
      setData((prev) => ({
        ...prev,
        files: prev.files.filter((f) => f.id !== fileId),
      }));
    } catch (err: any) {
      alert(err.message || 'Failed to delete file');
    }
  };

  const formatFileSize = (bytes: number) => {
    if (!bytes) return '0 B';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const getFileIcon = (mimeType?: string) => {
    if (mimeType?.includes('image')) return <ImageIcon className="h-4 w-4 text-emerald-500" />;
    if (mimeType?.includes('zip') || mimeType?.includes('tar')) return <FileArchive className="h-4 w-4 text-amber-500" />;
    if (mimeType?.includes('json') || mimeType?.includes('javascript')) return <FileCode className="h-4 w-4 text-purple-500" />;
    return <FileText className="h-4 w-4 text-indigo-500" />;
  };

  const totalBytes = data.files.reduce((acc, f) => acc + (f.size || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/90 dark:border-white/[0.08] pb-5">
        <div>
          <div className="inline-flex items-center space-x-2 text-xs font-bold text-indigo-600 dark:text-indigo-400 mb-1">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Encrypted Storage Vault</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center">
            <Files className="mr-2 h-5 w-5 sm:h-6 sm:w-6 text-indigo-600 dark:text-indigo-400" /> Document Repository & Vault
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            MIME-sanitized secure file storage with directory traversal prevention and workspace isolation.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" onClick={() => setIsFolderModalOpen(true)} className="shadow-sm">
            <FolderPlus className="mr-1.5 h-3.5 w-3.5" /> New Folder
          </Button>

          <label className="cursor-pointer">
            <input
              type="file"
              onChange={handleFileUpload}
              className="hidden"
              disabled={isUploading}
            />
            <span className="inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-indigo-600 via-indigo-600 to-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-md shadow-indigo-500/25 hover:shadow-indigo-500/40 transition-all select-none cursor-pointer">
              <UploadCloud className="mr-1.5 h-3.5 w-3.5" />
              {isUploading ? 'Uploading...' : 'Upload Document'}
            </span>
          </label>
        </div>
      </div>

      {/* Storage Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-4">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Vault Files</span>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{data.files.length}</div>
          <span className="text-xs text-slate-400 mt-1 block">Uploaded across workspace</span>
        </Card>

        <Card className="p-4">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Folders Created</span>
          <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">{data.folders.length}</div>
          <span className="text-xs text-slate-400 mt-1 block">Organizational groups</span>
        </Card>

        <Card className="p-4">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Storage Utilized</span>
          <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">{formatFileSize(totalBytes)}</div>
          <span className="text-xs text-slate-400 mt-1 block">Encrypted local volume</span>
        </Card>
      </div>

      {/* Folders & Documents Lists */}
      {isLoading ? (
        <div className="py-16 text-center text-xs text-slate-500">
          <div className="h-6 w-6 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2" />
          Loading document repository...
        </div>
      ) : data.files.length === 0 && data.folders.length === 0 ? (
        <Card className="p-12 text-center border-dashed">
          <HardDrive className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">No documents in this workspace</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">Upload PDFs, specifications, images, or design assets securely.</p>
        </Card>
      ) : (
        <div className="space-y-6">
          {/* Folders */}
          {data.folders.length > 0 && (
            <div>
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">Folders</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {data.folders.map((folder) => (
                  <Card key={folder.id} className="p-3.5 hover:border-indigo-500/40 transition-all flex items-center space-x-3">
                    <Folder className="h-5 w-5 text-indigo-500 shrink-0" />
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{folder.name}</span>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {/* Files List Table */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-bold">Uploaded Documents ({data.files.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {data.files.length === 0 ? (
                <div className="text-center py-8 text-xs text-slate-400">
                  No files uploaded yet. Click Upload Document above to add files.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="border-b border-slate-200 dark:border-white/[0.08] text-slate-400 uppercase tracking-wider">
                      <tr>
                        <th className="py-2.5 px-3">File Name</th>
                        <th className="py-2.5 px-3">Size</th>
                        <th className="py-2.5 px-3">MIME Format</th>
                        <th className="py-2.5 px-3">Uploaded</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                      {data.files.map((file) => (
                        <tr key={file.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 px-3 font-semibold text-slate-900 dark:text-slate-100 flex items-center space-x-2.5">
                            {getFileIcon(file.mimeType)}
                            <span className="truncate max-w-xs">{file.name}</span>
                          </td>
                          <td className="py-3 px-3 text-slate-500 font-mono">{formatFileSize(file.size)}</td>
                          <td className="py-3 px-3 text-slate-400 font-mono text-[11px]">{file.mimeType || 'unknown'}</td>
                          <td className="py-3 px-3 text-slate-400">
                            {new Date(file.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <div className="flex items-center justify-end space-x-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  try {
                                    await api.download(
                                      `/workspaces/${currentWorkspace?.id}/files/${file.id}/download`,
                                      file.name || 'document',
                                    );
                                  } catch (err: any) {
                                    alert(err.message || 'Failed to download document');
                                  }
                                }}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                                title="Download Document"
                              >
                                <Download className="h-4 w-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteFile(file.id)}
                                className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40"
                                title="Delete Document"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* New Folder Modal */}
      <Modal
        isOpen={isFolderModalOpen}
        onClose={() => setIsFolderModalOpen(false)}
        title="Create Storage Folder"
        description="Organize documents into categorized folders."
      >
        <form onSubmit={handleCreateFolder} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Folder Name
            </label>
            <Input
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="e.g. Design Specifications"
              className="mt-1"
              required
            />
          </div>
          <div className="flex justify-end space-x-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsFolderModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="gradient" type="submit">
              Create Folder
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
