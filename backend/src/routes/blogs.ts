import { Router, Response } from 'express';
import { store } from '../data/store.js';
import { requireAdminAuth, optionalAdminAuth, AuthenticatedRequest } from '../middleware/auth.js';

const router = Router();

// GET /api/blogs - Get all blog articles
router.get('/', optionalAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const blogs = store.getBlogs();
    if (!req.adminUser) {
      return res.json(blogs.filter((b) => b.status === 'Published' || !b.status));
    }
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve blog posts' });
  }
});

// GET /api/blogs/:id - Get single blog article
router.get('/:id', optionalAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const blog = store.getBlogById(req.params.id);
    if (!blog) {
      return res.status(404).json({ error: 'Blog post not found' });
    }
    if (!req.adminUser && blog.status && blog.status !== 'Published') {
      return res.status(404).json({ error: 'Blog post is in draft or archived' });
    }
    res.json(blog);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve blog post' });
  }
});

// POST /api/blogs - Create blog article (Admin only)
router.post('/', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const newBlog = req.body;
    if (!newBlog || !newBlog.title) {
      return res.status(400).json({ error: 'Blog post must have a title' });
    }
    const created = store.createBlog(newBlog, req.adminUser);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create blog post' });
  }
});

// PATCH /api/blogs/:id - Update blog article (Admin only)
router.patch('/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = store.updateBlog(req.params.id, req.body, req.adminUser);
    if (!updated) {
      return res.status(404).json({ error: 'Blog post not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update blog post' });
  }
});

// PUT /api/blogs/:id - Update blog article (Admin only)
router.put('/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const updated = store.updateBlog(req.params.id, req.body, req.adminUser);
    if (!updated) {
      return res.status(404).json({ error: 'Blog post not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update blog post' });
  }
});

// DELETE /api/blogs/:id - Delete blog article (Admin only)
router.delete('/:id', requireAdminAuth, (req: AuthenticatedRequest, res: Response) => {
  try {
    const success = store.deleteBlog(req.params.id, req.adminUser);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete blog post' });
  }
});

export default router;
