import React, { useState, useEffect, useRef } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import { TextStyle } from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Heading1,
  Heading2,
  Heading3,
  Pilcrow,
  List,
  ListOrdered,
  Quote,
  Minus,
  Link as LinkIcon,
  Unlink,
  Image as ImageIcon,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Undo2,
  Redo2,
  RemoveFormatting,
  Palette,
  Highlighter,
  Code2,
  Eye,
  Check,
  X,
} from 'lucide-react';
import { BlogImagePickerModal, ImageInsertData } from './BlogImagePickerModal';

interface BlogRichTextEditorProps {
  value: string;
  onChange: (content: string) => void;
  placeholder?: string;
  minHeight?: string;
}

// Quick color palette presets for professional documentation
const TEXT_COLORS = [
  { name: 'Default Dark', value: '#0b1c30' },
  { name: 'IT Kingdom Blue', value: '#0059bb' },
  { name: 'Deep Navy', value: '#002b66' },
  { name: 'Emerald Diagnostic', value: '#059669' },
  { name: 'Amber Warning', value: '#d97706' },
  { name: 'Critical Coral', value: '#dc2626' },
  { name: 'Purple Engineering', value: '#7c3aed' },
  { name: 'Slate Muted', value: '#64748b' },
];

const HIGHLIGHT_COLORS = [
  { name: 'Yellow Focus', value: '#fef08a' },
  { name: 'Blue Technical', value: '#bfdbfe' },
  { name: 'Green Verified', value: '#bbf7d0' },
  { name: 'Pink Critical', value: '#fbcfe8' },
  { name: 'Orange Highlight', value: '#fed7aa' },
];

export const BlogRichTextEditor: React.FC<BlogRichTextEditorProps> = ({
  value,
  onChange,
  placeholder = 'Write in-depth engineering writeups, troubleshooting steps, and customer guides...',
  minHeight = '320px',
}) => {
  const [isSourceMode, setIsSourceMode] = useState(false);
  const [sourceCode, setSourceCode] = useState(value);
  const [isImagePickerOpen, setIsImagePickerOpen] = useState(false);
  const [isLinkModalOpen, setIsLinkModalOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [colorMenuOpen, setColorMenuOpen] = useState(false);
  const [highlightMenuOpen, setHighlightMenuOpen] = useState(false);

  // Initialize Tiptap editor
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      Underline,
      TextStyle,
      Color,
      Highlight.configure({
        multicolor: true,
      }),
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          target: '_blank',
          rel: 'noopener noreferrer',
          class: 'text-[#0059bb] underline underline-offset-2 font-semibold',
        },
      }),
      Image.configure({
        inline: false,
        allowBase64: false,
        HTMLAttributes: {
          class: 'rounded-2xl max-w-full h-auto shadow-sm border border-slate-200 my-4',
        },
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class:
          'focus:outline-none p-4 sm:p-5 text-sm sm:text-base leading-relaxed text-[#0b1c30]',
        style: `min-height: ${minHeight};`,
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      onChange(html);
      setSourceCode(html);
    },
  });

  // Keep editor content in sync when value changes from outside (e.g. loading draft)
  useEffect(() => {
    if (editor && value !== editor.getHTML() && !isSourceMode) {
      editor.commands.setContent(value, { emitUpdate: false });
      setSourceCode(value);
    }
  }, [value, editor, isSourceMode]);

  // Handle switching between WYSIWYG and Source code mode
  const handleToggleSourceMode = () => {
    if (isSourceMode) {
      // Exiting source mode -> update editor
      if (editor) {
        editor.commands.setContent(sourceCode, { emitUpdate: true });
        onChange(sourceCode);
      }
      setIsSourceMode(false);
    } else {
      // Entering source mode -> sync sourceCode
      if (editor) {
        setSourceCode(editor.getHTML());
      }
      setIsSourceMode(true);
    }
  };

  const handleSourceCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newVal = e.target.value;
    setSourceCode(newVal);
    onChange(newVal);
  };

  // Link Dialog submission
  const handleSetLink = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editor) return;

    if (!linkUrl.trim()) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      setIsLinkModalOpen(false);
      return;
    }

    let finalLink = linkUrl.trim();
    if (
      !/^https?:\/\//i.test(finalLink) &&
      !/^mailto:/i.test(finalLink) &&
      !/^tel:/i.test(finalLink) &&
      !/^\//i.test(finalLink) &&
      !/^#/i.test(finalLink)
    ) {
      finalLink = `https://${finalLink}`;
    }

    editor.chain().focus().extendMarkRange('link').setLink({ href: finalLink }).run();
    setIsLinkModalOpen(false);
    setLinkUrl('');
  };

  const openLinkModal = () => {
    if (!editor) return;
    const previousUrl = editor.getAttributes('link').href || '';
    setLinkUrl(previousUrl);
    setIsLinkModalOpen(true);
  };

  // Image Insertion from Image Picker Modal
  const handleInsertImage = (data: ImageInsertData) => {
    if (!editor) return;

    editor
      .chain()
      .focus()
      .setImage({
        src: data.url,
        alt: data.alt,
        title: data.caption || data.alt,
      })
      .run();
  };

  // Word and character count calculation
  const textContent = editor?.getText() || '';
  const wordCount = textContent.trim() ? textContent.trim().split(/\s+/).length : 0;
  const charCount = textContent.length;

  return (
    <div className="border border-slate-200/90 dark:border-[#1e2d42] rounded-2xl overflow-hidden bg-white dark:bg-[#111a2c] shadow-xs focus-within:border-[#0059bb] dark:focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-[#0059bb]/10 transition-all">
      {/* Editor Main Toolbar */}
      <div className="bg-slate-50/90 dark:bg-[#142034] border-b border-slate-200/80 dark:border-[#1e2d42] p-2 flex flex-wrap items-center gap-1 text-slate-700 dark:text-slate-300 select-none">
        {/* Undo / Redo */}
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-slate-200 dark:border-[#1e2d42]">
          <button
            type="button"
            title="Undo (Ctrl+Z)"
            disabled={!editor || !editor.can().undo()}
            onClick={() => editor?.chain().focus().undo().run()}
            className="p-1.5 rounded-lg hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] disabled:opacity-40 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
          >
            <Undo2 className="size-4" />
          </button>
          <button
            type="button"
            title="Redo (Ctrl+Y)"
            disabled={!editor || !editor.can().redo()}
            onClick={() => editor?.chain().focus().redo().run()}
            className="p-1.5 rounded-lg hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] disabled:opacity-40 text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
          >
            <Redo2 className="size-4" />
          </button>
        </div>

        {/* Headings & Paragraph Selector */}
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-slate-200 dark:border-[#1e2d42]">
          <button
            type="button"
            title="Normal Paragraph"
            onClick={() => editor?.chain().focus().setParagraph().run()}
            className={`p-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
              editor?.isActive('paragraph') && !editor?.isActive('heading')
                ? 'bg-[#0059bb] text-white shadow-xs'
                : 'hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300'
            }`}
          >
            <Pilcrow className="size-4" />
          </button>
          <button
            type="button"
            title="Heading 1 (Main Section)"
            onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
            className={`p-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
              editor?.isActive('heading', { level: 1 })
                ? 'bg-[#0059bb] text-white shadow-xs'
                : 'hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300'
            }`}
          >
            <Heading1 className="size-4" />
          </button>
          <button
            type="button"
            title="Heading 2 (Sub-section)"
            onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
            className={`p-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
              editor?.isActive('heading', { level: 2 })
                ? 'bg-[#0059bb] text-white shadow-xs'
                : 'hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300'
            }`}
          >
            <Heading2 className="size-4" />
          </button>
          <button
            type="button"
            title="Heading 3 (Minor Topic)"
            onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
            className={`p-1.5 rounded-lg font-bold text-xs transition-colors cursor-pointer ${
              editor?.isActive('heading', { level: 3 })
                ? 'bg-[#0059bb] text-white shadow-xs'
                : 'hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300'
            }`}
          >
            <Heading3 className="size-4" />
          </button>
        </div>

        {/* Inline Formatting: Bold, Italic, Underline */}
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-slate-200 dark:border-[#1e2d42]">
          <button
            type="button"
            title="Bold (Ctrl+B)"
            onClick={() => editor?.chain().focus().toggleBold().run()}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor?.isActive('bold')
                ? 'bg-[#0059bb] text-white shadow-xs'
                : 'hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300'
            }`}
          >
            <Bold className="size-4" />
          </button>
          <button
            type="button"
            title="Italic (Ctrl+I)"
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor?.isActive('italic')
                ? 'bg-[#0059bb] text-white shadow-xs'
                : 'hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300'
            }`}
          >
            <Italic className="size-4" />
          </button>
          <button
            type="button"
            title="Underline (Ctrl+U)"
            onClick={() => editor?.chain().focus().toggleUnderline().run()}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor?.isActive('underline')
                ? 'bg-[#0059bb] text-white shadow-xs'
                : 'hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300'
            }`}
          >
            <UnderlineIcon className="size-4" />
          </button>
        </div>

        {/* Alignment */}
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-slate-200 dark:border-[#1e2d42]">
          <button
            type="button"
            title="Align Left"
            onClick={() => editor?.chain().focus().setTextAlign('left').run()}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor?.isActive({ textAlign: 'left' })
                ? 'bg-[#0059bb] text-white shadow-xs'
                : 'hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300'
            }`}
          >
            <AlignLeft className="size-4" />
          </button>
          <button
            type="button"
            title="Align Center"
            onClick={() => editor?.chain().focus().setTextAlign('center').run()}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor?.isActive({ textAlign: 'center' })
                ? 'bg-[#0059bb] text-white shadow-xs'
                : 'hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300'
            }`}
          >
            <AlignCenter className="size-4" />
          </button>
          <button
            type="button"
            title="Align Right"
            onClick={() => editor?.chain().focus().setTextAlign('right').run()}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor?.isActive({ textAlign: 'right' })
                ? 'bg-[#0059bb] text-white shadow-xs'
                : 'hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300'
            }`}
          >
            <AlignRight className="size-4" />
          </button>
        </div>

        {/* Lists & Blockquote */}
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-slate-200 dark:border-[#1e2d42]">
          <button
            type="button"
            title="Bullet List"
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor?.isActive('bulletList')
                ? 'bg-[#0059bb] text-white shadow-xs'
                : 'hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300'
            }`}
          >
            <List className="size-4" />
          </button>
          <button
            type="button"
            title="Numbered List"
            onClick={() => editor?.chain().focus().toggleOrderedList().run()}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor?.isActive('orderedList')
                ? 'bg-[#0059bb] text-white shadow-xs'
                : 'hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300'
            }`}
          >
            <ListOrdered className="size-4" />
          </button>
          <button
            type="button"
            title="Blockquote"
            onClick={() => editor?.chain().focus().toggleBlockquote().run()}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor?.isActive('blockquote')
                ? 'bg-[#0059bb] text-white shadow-xs'
                : 'hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300'
            }`}
          >
            <Quote className="size-4" />
          </button>
          <button
            type="button"
            title="Horizontal Divider"
            onClick={() => editor?.chain().focus().setHorizontalRule().run()}
            className="p-1.5 rounded-lg hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300 transition-colors cursor-pointer"
          >
            <Minus className="size-4" />
          </button>
        </div>

        {/* Text Color Dropdown */}
        <div className="relative pr-1.5 border-r border-slate-200 dark:border-[#1e2d42]">
          <button
            type="button"
            title="Text Color"
            onClick={() => {
              setColorMenuOpen(!colorMenuOpen);
              setHighlightMenuOpen(false);
            }}
            className="p-1.5 rounded-lg hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Palette className="size-4" />
            <div
              className="size-2 rounded-full border border-slate-300 dark:border-slate-600"
              style={{
                backgroundColor: editor?.getAttributes('textStyle').color || '#0b1c30',
              }}
            />
          </button>

          {colorMenuOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-44 bg-white dark:bg-[#142034] border border-slate-200 dark:border-[#1e2d42] rounded-xl shadow-xl p-2 z-30 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1 pb-1 border-b border-slate-100 dark:border-[#1e2d42]">
                Text Colors
              </div>
              <div className="grid grid-cols-4 gap-1.5 pt-1">
                {TEXT_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.name}
                    onClick={() => {
                      editor?.chain().focus().setColor(c.value).run();
                      setColorMenuOpen(false);
                    }}
                    className="size-7 rounded-lg border border-slate-200 dark:border-slate-700 flex items-center justify-center hover:scale-110 transition-transform cursor-pointer"
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  editor?.chain().focus().unsetColor().run();
                  setColorMenuOpen(false);
                }}
                className="w-full text-left text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white pt-1.5 px-1 hover:underline cursor-pointer"
              >
                Reset to default
              </button>
            </div>
          )}
        </div>

        {/* Highlight Color Dropdown */}
        <div className="relative pr-1.5 border-r border-slate-200 dark:border-[#1e2d42]">
          <button
            type="button"
            title="Background Highlight"
            onClick={() => {
              setHighlightMenuOpen(!highlightMenuOpen);
              setColorMenuOpen(false);
            }}
            className="p-1.5 rounded-lg hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300 flex items-center gap-1 transition-colors cursor-pointer"
          >
            <Highlighter className="size-4" />
          </button>

          {highlightMenuOpen && (
            <div className="absolute left-0 top-full mt-1.5 w-44 bg-white dark:bg-[#142034] border border-slate-200 dark:border-[#1e2d42] rounded-xl shadow-xl p-2 z-30 space-y-1">
              <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 px-1 pb-1 border-b border-slate-100 dark:border-[#1e2d42]">
                Highlights
              </div>
              <div className="grid grid-cols-5 gap-1.5 pt-1">
                {HIGHLIGHT_COLORS.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    title={c.name}
                    onClick={() => {
                      editor?.chain().focus().toggleHighlight({ color: c.value }).run();
                      setHighlightMenuOpen(false);
                    }}
                    className="size-6 rounded-md border border-slate-200 dark:border-slate-700 hover:scale-110 transition-transform cursor-pointer"
                    style={{ backgroundColor: c.value }}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  editor?.chain().focus().unsetHighlight().run();
                  setHighlightMenuOpen(false);
                }}
                className="w-full text-left text-[11px] font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white pt-1.5 px-1 hover:underline cursor-pointer"
              >
                Remove highlight
              </button>
            </div>
          )}
        </div>

        {/* Hyperlink */}
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-slate-200 dark:border-[#1e2d42]">
          <button
            type="button"
            title="Insert or Edit Link"
            onClick={openLinkModal}
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              editor?.isActive('link')
                ? 'bg-[#0059bb] text-white shadow-xs'
                : 'hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-700 dark:text-slate-300'
            }`}
          >
            <LinkIcon className="size-4" />
          </button>
          {editor?.isActive('link') && (
            <button
              type="button"
              title="Remove Link"
              onClick={() => editor.chain().focus().unsetLink().run()}
              className="p-1.5 rounded-lg hover:bg-rose-100 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 transition-colors cursor-pointer"
            >
              <Unlink className="size-4" />
            </button>
          )}
        </div>

        {/* Media / Image Insertion */}
        <div className="flex items-center gap-0.5 pr-1.5 border-r border-slate-200 dark:border-[#1e2d42]">
          <button
            type="button"
            title="Insert Image (URL, Preset, or Local)"
            onClick={() => setIsImagePickerOpen(true)}
            className="px-2.5 py-1.5 rounded-lg bg-blue-50/80 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-[#0059bb] dark:text-blue-400 border border-blue-200 dark:border-blue-900/50 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <ImageIcon className="size-4" />
            <span>Add Image</span>
          </button>
        </div>

        {/* Clear Formatting */}
        <button
          type="button"
          title="Clear Formatting"
          onClick={() => editor?.chain().focus().clearNodes().unsetAllMarks().run()}
          className="p-1.5 rounded-lg hover:bg-slate-200/80 dark:hover:bg-[#1c2e4a] text-slate-600 dark:text-slate-300 transition-colors cursor-pointer"
        >
          <RemoveFormatting className="size-4" />
        </button>

        {/* Source Mode Toggle */}
        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            title={isSourceMode ? 'Switch to Visual WYSIWYG Editor' : 'Switch to HTML/Markdown Source'}
            onClick={handleToggleSourceMode}
            className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              isSourceMode
                ? 'bg-amber-600 text-white shadow-xs'
                : 'bg-slate-100 hover:bg-slate-200 dark:bg-[#18263e] dark:hover:bg-[#203452] text-slate-700 dark:text-slate-300'
            }`}
          >
            {isSourceMode ? (
              <>
                <Eye className="size-3.5" />
                <span>Visual View</span>
              </>
            ) : (
              <>
                <Code2 className="size-3.5" />
                <span>Source Code</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Editor Content Area */}
      <div className="relative">
        {isSourceMode ? (
          <div className="p-3 bg-slate-900 text-slate-100 font-mono text-xs">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-800 text-slate-400 text-[11px]">
              <span>Direct HTML / Markdown Code Editor</span>
              <span>Changes reflect in visual mode upon toggling</span>
            </div>
            <textarea
              rows={14}
              value={sourceCode}
              onChange={handleSourceCodeChange}
              placeholder="<p>Enter HTML or article content directly...</p>"
              className="w-full bg-slate-950 text-slate-200 border border-slate-800 rounded-xl p-3 focus:outline-none focus:border-blue-500 font-mono text-xs leading-relaxed"
            />
          </div>
        ) : (
          <EditorContent editor={editor} />
        )}
      </div>

      {/* Editor Footer / Counter Bar */}
      <div className="bg-slate-50/70 dark:bg-[#142034] border-t border-slate-100 dark:border-[#1e2d42] px-4 py-2 flex items-center justify-between text-[11px] text-slate-400 dark:text-slate-500">
        <div className="flex items-center gap-3">
          <span>{wordCount} {wordCount === 1 ? 'word' : 'words'}</span>
          <span>·</span>
          <span>{charCount} characters</span>
          <span>·</span>
          <span>~{Math.max(1, Math.ceil(wordCount / 200))} min read</span>
        </div>
        <div className="flex items-center gap-1 text-slate-400 dark:text-slate-500">
          <span>ProseMirror + Tiptap Active</span>
        </div>
      </div>

      {/* Inline Link Insertion Modal */}
      {isLinkModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 dark:bg-slate-950/80 backdrop-blur-xs"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsLinkModalOpen(false);
          }}
        >
          <div className="w-full max-w-sm bg-white dark:bg-[#111a2c] border border-slate-200 dark:border-[#1e2d42] rounded-2xl shadow-xl p-5 space-y-3 animate-in zoom-in-95">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-sm text-[#0b1c30] dark:text-white">Insert / Edit Hyperlink</h4>
              <button
                type="button"
                onClick={() => setIsLinkModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
              >
                <X className="size-4" />
              </button>
            </div>
            <form onSubmit={handleSetLink} className="space-y-3">
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 mb-1">
                  Destination URL
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  value={linkUrl}
                  onChange={(e) => setLinkUrl(e.target.value)}
                  placeholder="https://itkingdom.in/services/laptop-screen"
                  className="w-full bg-slate-50 dark:bg-[#0b111e] border border-slate-200 dark:border-[#223552] rounded-xl px-3 py-2 text-xs text-[#0b1c30] dark:text-slate-100 focus:outline-none focus:border-[#0059bb] dark:focus:border-blue-500"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsLinkModalOpen(false)}
                  className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-[#223552] text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#18263e] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#0059bb] hover:bg-[#004ca0] text-white text-xs font-bold cursor-pointer"
                >
                  Apply Link
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Image Picker Modal */}
      <BlogImagePickerModal
        isOpen={isImagePickerOpen}
        onClose={() => setIsImagePickerOpen(false)}
        onSelectImage={handleInsertImage}
        title="Insert Inline Article Image"
      />
    </div>
  );
};
