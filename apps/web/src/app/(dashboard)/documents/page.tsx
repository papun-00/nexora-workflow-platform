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
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center">
            <Files className="mr-2 h-6 w-6 text-indigo-600" /> Document Repository & Vault
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            MIME-sanitized secure file storage with version tracking and workspace tenant isolation.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button variant="outline" size="sm" onClick={() => setIsFolderModalOpen(true)}>
            <FolderPlus className="mr-1.5 h-4 w-4" /> New Folder
          </Button>

          <label className="cursor-pointer">
            <input
              type="file"
              onChange={handleFileUpload}
              className="hidden"
              disabled={isUploading}
            />
            <span className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 transition-colors">
              <UploadCloud className="mr-1.5 h-4 w-4" />
              {isUploading ? 'Uploading...' : 'Upload File'}
            </span>
          </label>
        </div>
      </div>

      {/* Folders & Documents Grid */}
      {isLoading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading documents...</div>
      ) : data.files.length === 0 && data.folders.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-800 p-12 text-center bg-white dark:bg-slate-900/40">
          <HardDrive className="h-10 w-10 text-slate-400 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-800 dark:text-slate-200">No documents in this workspace</h3>
          <p className="text-xs text-slate-500 mt-1 mb-4">Upload PDFs, specifications, images or design assets securely.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Folders */}
          {data.folders.length > 0 && (
            <div>
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">Folders</h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {data.folders.map((folder) => (
                  <div
                    key={folder.id}
                    className="flex items-center space-x-3 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-indigo-500/40 cursor-pointer"
                  >
                    <Folder className="h-5 w-5 text-indigo-500" />
                    <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 truncate">{folder.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Files Table */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold">Uploaded Documents ({data.files.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {data.files.map((file) => (
                  <div
                    key={file.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm"
                  >
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="h-9 w-9 rounded-lg bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 flex items-center justify-center shrink-0">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="truncate">
                        <div className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {file.originalName}
                        </div>
                        <div className="text-xs text-slate-400">
                          {formatFileSize(file.size)} • Version {file.version} • Uploaded by {file.uploadedBy?.profile?.fullName || file.uploadedBy?.email}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2 shrink-0">
                      <a
                        href={`http://localhost:4000/api/v1/workspaces/${currentWorkspace?.id}/files/${file.id}/download`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <Button variant="outline" size="sm" className="h-8">
                          <Download className="mr-1 h-3.5 w-3.5" /> Download
                        </Button>
                      </a>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteFile(file.id)}
                        className="h-8 text-red-500 hover:text-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* New Folder Modal */}
      <Modal
        isOpen={isFolderModalOpen}
        onClose={() => setIsFolderModalOpen(false)}
        title="Create New Folder"
        description="Organize workspace documents and attachments."
      >
        <form onSubmit={handleCreateFolder} className="space-y-4">
          <div>
            <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">Folder Name</label>
            <Input
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              placeholder="e.g. Architectural Specs"
              className="mt-1"
              required
            />
          </div>
          <div className="flex justify-end space-x-3 pt-2">
            <Button variant="outline" type="button" onClick={() => setIsFolderModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="default" type="submit">
              Create Folder
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
