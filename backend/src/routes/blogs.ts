import { Router, Request, Response } from 'express';
import { store } from '../data/store.js';

const router = Router();

// GET /api/blogs - Get all blog articles
router.get('/', (_req: Request, res: Response) => {
  try {
    const blogs = store.getBlogs();
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve blog posts' });
  }
});

// GET /api/blogs/:id - Get single blog article
router.get('/:id', (req: Request, res: Response) => {
  try {
    const blog = store.getBlogById(req.params.id);
    if (!blog) {
      return res.status(404).json({ error: 'Blog post not found' });
    }
    res.json(blog);
  } catch (err) {
    res.status(500).json({ error: 'Failed to retrieve blog post' });
  }
});

// POST /api/blogs - Create blog article
router.post('/', (req: Request, res: Response) => {
  try {
    const newBlog = req.body;
    if (!newBlog || !newBlog.title) {
      return res.status(400).json({ error: 'Blog post must have a title' });
    }
    if (!newBlog.id) {
      newBlog.id = newBlog.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 50);
    }
    const created = store.createBlog(newBlog);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create blog post' });
  }
});

// PUT /api/blogs/:id - Update blog article
router.put('/:id', (req: Request, res: Response) => {
  try {
    const updated = store.updateBlog(req.params.id, req.body);
    if (!updated) {
      return res.status(404).json({ error: 'Blog post not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update blog post' });
  }
});

// DELETE /api/blogs/:id - Delete blog article
router.delete('/:id', (req: Request, res: Response) => {
  try {
    const success = store.deleteBlog(req.params.id);
    res.json({ success });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete blog post' });
  }
});

export default router;
