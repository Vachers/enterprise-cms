"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { Upload, Grid, List, Copy, Trash2, Loader2, Image as ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { bytesToSize, formatRelativeTime } from "@/lib/utils";
import type { Media } from "@/lib/db/schema";

export function MediaLibrary({ files: initialFiles }: { files: Media[] }) {
  const [files, setFiles] = useState(initialFiles);
  const [view, setView] = useState<"grid" | "list">("grid");
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  const handleUpload = async (fileList: FileList) => {
    setUploading(true);
    const uploadPromises = Array.from(fileList).map(async (file) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", file.type.startsWith("image/") ? "image" : "document");

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      if (!res.ok) throw new Error(`Failed to upload ${file.name}`);
      const { data } = await res.json();
      return data;
    });

    try {
      const uploaded = await Promise.all(uploadPromises);
      setFiles((prev) => [...uploaded, ...prev]);
      toast.success(`${uploaded.length} file(s) uploaded`);
    } catch {
      toast.error("Some files failed to upload");
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      if (e.dataTransfer.files.length) {
        await handleUpload(e.dataTransfer.files);
      }
    },
    [handleUpload]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.length) handleUpload(e.target.files);
  };

  const copyUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    toast.success("URL copied!");
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <Button
            variant={view === "grid" ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setView("grid")}
          >
            <Grid className="h-4 w-4" />
          </Button>
          <Button
            variant={view === "list" ? "secondary" : "ghost"}
            size="icon"
            onClick={() => setView("list")}
          >
            <List className="h-4 w-4" />
          </Button>
        </div>

        <label className="cursor-pointer">
          <Button asChild disabled={uploading}>
            <span>
              {uploading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Upload className="mr-2 h-4 w-4" />
              )}
              Upload Files
            </span>
          </Button>
          <input
            type="file"
            className="hidden"
            multiple
            accept="image/*,video/*,application/pdf"
            onChange={handleFileInput}
          />
        </label>
      </div>

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
          dragOver ? "border-primary bg-primary/5" : "border-muted"
        }`}
      >
        <Upload className="mx-auto mb-2 h-8 w-8 text-muted-foreground" />
        <p className="text-sm text-muted-foreground">Drag and drop files here, or use the button above</p>
      </div>

      {/* Files */}
      {view === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {files.map((file) => (
            <div key={file.id} className="group relative overflow-hidden rounded-lg border bg-muted">
              <div className="aspect-square">
                {file.type === "image" ? (
                  <Image
                    src={file.url}
                    alt={file.alt ?? ""}
                    fill
                    className="object-cover"
                    sizes="200px"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <ImageIcon className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
              </div>
              <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/50 opacity-0 transition-opacity group-hover:opacity-100">
                <Button
                  variant="secondary"
                  size="icon"
                  className="h-8 w-8"
                  onClick={() => copyUrl(file.url)}
                >
                  <Copy className="h-4 w-4" />
                </Button>
              </div>
              <div className="p-2">
                <p className="truncate text-[11px] text-muted-foreground">{file.alt ?? "No alt"}</p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <Card className="overflow-hidden">
          <table className="w-full text-sm">
            <thead className="border-b bg-muted/50">
              <tr>
                <th className="px-4 py-2 text-left text-muted-foreground">File</th>
                <th className="px-4 py-2 text-left text-muted-foreground">Type</th>
                <th className="px-4 py-2 text-right text-muted-foreground">Size</th>
                <th className="px-4 py-2 text-left text-muted-foreground">Uploaded</th>
                <th className="px-4 py-2 text-right text-muted-foreground">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {files.map((file) => (
                <tr key={file.id} className="hover:bg-muted/30">
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-2">
                      {file.type === "image" ? (
                        <div className="relative h-8 w-8 overflow-hidden rounded border">
                          <Image src={file.url} alt="" fill className="object-cover" sizes="32px" />
                        </div>
                      ) : (
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                      )}
                      <span className="max-w-[200px] truncate">{file.alt ?? file.url.split("/").pop()}</span>
                    </div>
                  </td>
                  <td className="px-4 py-2">
                    <Badge variant="outline" className="text-xs">{file.type}</Badge>
                  </td>
                  <td className="px-4 py-2 text-right text-muted-foreground">
                    {file.size ? bytesToSize(file.size) : "—"}
                  </td>
                  <td className="px-4 py-2 text-muted-foreground">
                    {formatRelativeTime(file.createdAt)}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => copyUrl(file.url)}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
