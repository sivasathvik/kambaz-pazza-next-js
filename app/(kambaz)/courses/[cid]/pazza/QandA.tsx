"use client";
// P1. Q&A screen shell. Holds the screen state and passes it down as props:
//   selectedFolder  folder _id or null (no filter)
//   selectedPostId  post _id or null
//   mode            "glance" (Class at a Glance) | "view" (a post) | "new" (New Post form)
//   sidebarOpen     List of Posts sidebar shown/hidden
//   search          text in the search box
// It also loads the course's folders and the posts the user can see, and hands out
// reloadPosts() so P2/P3 components refresh after create/update/delete (Phase 1 rule).
// Phase 2: folders + selectedFolder now live in store/foldersStore.ts (P1).
// Posts move into P2's postsStore later; the props passed down stay the same.
import { useCallback, useEffect, useState } from "react";
import useCurrentUser from "./useCurrentUser";
import { useFoldersStore } from "./store/foldersStore";
import { usePostsStore } from "./store/postsStore";
import FolderFilters from "./FolderFilters";
import PostsSidebar from "./PostsSidebar";
import NewPostForm from "./NewPostForm";
import ClassAtAGlance from "./ClassAtAGlance";
import PostView from "./PostView";
import type { Post } from "./types";

export type Mode = "glance" | "view" | "new";

export default function QandA({ cid }: { cid: string }) {
  const user = useCurrentUser();

  const folders = useFoldersStore((s) => s.folders);
  const selectedFolder = useFoldersStore((s) => s.selectedFolder);
  const setSelectedFolder = useFoldersStore((s) => s.setSelectedFolder);
  const loadFolders = useFoldersStore((s) => s.loadFolders);

  const posts = usePostsStore((s) => s.posts);
  const selectedPostId = usePostsStore((s) => s.selectedPostId);
  const setSelectedPostId = usePostsStore((s) => s.setSelectedPostId);
  const search = usePostsStore((s) => s.search);
  const setSearch = usePostsStore((s) => s.setSearch);
  const loadPosts = usePostsStore((s) => s.loadPosts);
  const [mode, setMode] = useState<Mode>("glance");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Call after any post create/update/delete (Phase 1 has no automatic re-render).
  const reloadPosts = useCallback(async () => {
    if (!user) return;
    await loadPosts(cid, user);
  }, [cid, user, loadPosts]);

  // Folders come from the store; loading a different course resets the folder filter.
  useEffect(() => {
    loadFolders(cid);
  }, [cid, loadFolders]);

  useEffect(() => {
    if (!user) return;
    loadPosts(cid, user);
  }, [cid, user, loadPosts]);

  // ----- actions passed to children -----
  const selectPost = (postId: string) => {
    setSelectedPostId(postId);
    setMode("view");
  };
  const startNewPost = () => {
    setSelectedPostId(null);
    setMode("new");
  };
  const showGlance = () => {
    setSelectedPostId(null);
    setMode("glance");
  };
  // After New Post succeeds: reload, then select + show the new post.
  const onPostCreated = async (post: Post) => {
    await reloadPosts();
    selectPost(post._id);
  };
  // After the shown post is deleted: reload and go back to Class at a Glance.
  const onPostDeleted = async () => {
    await reloadPosts();
    showGlance();
  };

  if (!user) return <div className="p-3">Loading...</div>;

  const selectedPost = posts.find((p) => p._id === selectedPostId);

  return (
    <div id="wd-pazza-qanda">
      <FolderFilters folders={folders} selectedFolder={selectedFolder} onSelect={setSelectedFolder} />
      <div className="flex min-h-[70vh]">
        <aside
          id="wd-pazza-posts-sidebar-column"
          className={`shrink-0 border-e border-neutral-300 ${sidebarOpen ? "w-[320px]" : "w-10"}`}
        >
          <PostsSidebar
            user={user}
            posts={posts}
            folders={folders}
            selectedFolder={selectedFolder}
            selectedPostId={selectedPostId}
            search={search}
            setSearch={setSearch}
            sidebarOpen={sidebarOpen}
            toggleSidebar={() => setSidebarOpen((open) => !open)}
            onSelectPost={selectPost}
            onNewPost={startNewPost}
          />
        </aside>
        <main id="wd-pazza-post-screen" className="min-w-0 flex-1 p-3">
          {mode === "new" && (
            <NewPostForm
              cid={cid}
              user={user}
              folders={folders}
              onCancel={showGlance}
              onCreated={onPostCreated}
            />
          )}
          {mode === "view" && selectedPost && (
            <PostView
              key={selectedPost._id}
              user={user}
              post={selectedPost}
              folders={folders}
              reloadPosts={reloadPosts}
              onDeleted={onPostDeleted}
            />
          )}
          {(mode === "glance" || (mode === "view" && !selectedPost)) && (
            <ClassAtAGlance cid={cid} user={user} posts={posts} />
          )}
        </main>
      </div>
    </div>
  );
}
