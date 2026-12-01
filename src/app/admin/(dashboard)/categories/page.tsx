
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  FolderTree,
  Folder,
  Plus,
  Pencil,
  Trash2,
  ChevronDown,
  ChevronLeft,
  Search,
} from "lucide-react";

import type { Category } from "@/types/category";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type CategoryForm = {
  name: string;
  slug: string;
  parentId: string;
};

const initialForm: CategoryForm = {
  name: "",
  slug: "",
  parentId: "",
};

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [collapsedCategories, setCollapsedCategories] = useState<Set<string>>(
    new Set()
  );
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] =
    useState<Category | null>(null);
  const [form, setForm] = useState<CategoryForm>(initialForm);

  const fetchCategories = useCallback(async () => {
    try {
      setError("");
      const response = await fetch("/api/categories");

      if (!response.ok) {
        throw new Error("دریافت دسته بندی ها ناموفق بود");
      }

      const data: Category[] = await response.json();
      setCategories(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "خطا در دریافت دسته بندی ها"
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  function getDescendants(id: string): string[] {
    const children = categories.filter((item) => item.parentId === id);

    return children.flatMap((child) => [
      child.id,
      ...getDescendants(child.id),
    ]);
  }

  function openCreate(parentId: string | null = null) {
    setEditingCategory(null);
    setForm({
      ...initialForm,
      parentId: parentId ?? "",
    });
    setError("");
    setDialogOpen(true);
  }

  function openEdit(category: Category) {
    setEditingCategory(category);
    setForm({
      name: category.name,
      slug: category.slug,
      parentId: category.parentId ?? "",
    });
    setError("");
    setDialogOpen(true);
  }
  function toggleCategory(id: string) {
    setCollapsedCategories((prev) => {
      const next = new Set(prev);

      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }

      return next;
    });
  }

  async function handleSave() {
    if (!form.name.trim() || !form.slug.trim()) {
      setError("نام و اسلاگ دسته بندی الزامی هستند");
      return;
    }

    setIsSaving(true);
    setError("");

    try {
      const response = await fetch(
        editingCategory
          ? `/api/categories/${editingCategory.id}`
          : "/api/categories",
        {
          method: editingCategory ? "PATCH" : "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            name: form.name.trim(),
            slug: form.slug.trim(),
            parentId: form.parentId || null,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "عملیات ناموفق بود");
      }

      setDialogOpen(false);
      await fetchCategories();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "خطا در ذخیره اطلاعات"
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(category: Category) {
    const confirmed = window.confirm(
      `آیا از حذف دسته بندی «${category.name}» مطمئن هستید؟`
    );

    if (!confirmed) return;

    try {
      setError("");

      const response = await fetch(`/api/categories/${category.id}`, {
        method: "DELETE",
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "حذف دسته بندی ناموفق بود");
      }

      await fetchCategories();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "خطا در حذف دسته بندی"
      );
    }
  }

  const sortedCategories = [...categories].sort((a, b) =>
    a.name.localeCompare(b.name, "fa")
  );

  function renderTree(parentId: string | null = null, depth = 0) {
    const items = sortedCategories.filter(
      (category) => category.parentId === parentId
    );

    return items.map((category) => {
      const hasChildren = categories.some(
        (item) => item.parentId === category.id
      );

      return (
        <div key={category.id}>
          <div
            className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] px-3 py-3 transition-colors hover:bg-[var(--accent)]"
            style={{ marginRight: `${depth * 24}px` }}
          >
            <div className="flex min-w-0 items-center gap-2">
              {hasChildren ? (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => toggleCategory(category.id)}
                  aria-label="باز و بسته کردن زیرمجموعه ها"
                >
                  {collapsedCategories.has(category.id) ? (
                    <ChevronLeft size={16} />
                  ) : (
                    <ChevronDown size={16} />
                  )}
                </Button>
              ) : (
                <ChevronLeft
                  size={16}
                  className="shrink-0 text-[var(--muted-foreground)]"
                />
              )}

              <Folder
                size={18}
                className="shrink-0 text-[var(--primary)]"
              />

              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-[var(--foreground)]">
                  {category.name}
                </p>
                <p className="truncate text-xs text-[var(--muted-foreground)]">
                  {category.slug}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <Button
                variant="ghost"
                size="icon"
                title="افزودن زیرمجموعه"
                onClick={() => openCreate(category.id)}
              >
                <Plus size={16} />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                title="ویرایش"
                onClick={() => openEdit(category)}
              >
                <Pencil size={16} />
              </Button>

              <Button
                variant="ghost"
                size="icon"
                title="حذف"
                className="text-destructive hover:text-destructive"
                onClick={() => handleDelete(category)}
              >
                <Trash2 size={16} />
              </Button>
            </div>
          </div>

          {hasChildren &&
            !collapsedCategories.has(category.id) &&
            renderTree(category.id, depth + 1)}
        </div>
      );
    });
  }

  const filteredCategories = search.trim()
    ? sortedCategories.filter((category) =>
      category.name.toLowerCase().includes(search.trim().toLowerCase())
    )
    : [];

  const excludedIds = editingCategory
    ? [editingCategory.id, ...getDescendants(editingCategory.id)]
    : [];
  function getCategoryOptions(
    parentId: string | null = null,
    depth = 0
  ): { category: Category; depth: number }[] {
    return sortedCategories
      .filter(
        (category) =>
          category.parentId === parentId &&
          !excludedIds.includes(category.id)
      )
      .sort((a, b) => a.name.localeCompare(b.name, "fa"))
      .flatMap((category) => [
        { category, depth },
        ...getCategoryOptions(category.id, depth + 1),
      ]);
  }

  const categoryOptions = getCategoryOptions();

  return (
    <section className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex items-center gap-2">
            <FolderTree className="text-[var(--primary)]" size={24} />
            <h1 className="text-xl font-bold text-[var(--foreground)]">
              مدیریت دسته بندی ها
            </h1>
          </div>
          <p className="mt-2 text-sm text-[var(--muted-foreground)]">
            مدیریت ساختار و زیرمجموعه های محصولات فروشگاه
          </p>
        </div>

        <Button
          variant="admin"
          onClick={() => openCreate()}
        >
          <Plus size={18} />
          دسته بندی جدید
        </Button>
      </div>

      <div className="relative">
        <Search
          size={18}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
        />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="جستجوی دسته بندی..."
          className="pr-10"
        />
      </div>

      {error && !dialogOpen && (
        <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold text-[var(--foreground)]">
            ساختار دسته بندی ها
          </h2>
          <span className="text-xs text-[var(--muted-foreground)]">
            {categories.length} دسته بندی
          </span>
        </div>

        {isLoading ? (
          <p className="py-12 text-center text-sm text-[var(--muted-foreground)]">
            در حال دریافت دسته بندی ها...
          </p>
        ) : search.trim() ? (
          <div className="space-y-2">
            {filteredCategories.length ? (
              filteredCategories.map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] p-3"
                >
                  <span className="text-sm">{category.name}</span>
                  <Button
                    size="icon"
                    variant="ghost"
                    onClick={() => openEdit(category)}
                  >
                    <Pencil size={16} />
                  </Button>
                </div>
              ))
            ) : (
              <p className="py-8 text-center text-sm text-[var(--muted-foreground)]">
                دسته بندی موردنظر پیدا نشد
              </p>
            )}
          </div>
        ) : categories.length ? (
          <div className="space-y-2">{renderTree()}</div>
        ) : (
          <div className="py-12 text-center">
            <FolderTree
              size={36}
              className="mx-auto mb-3 text-[var(--muted-foreground)]"
            />
            <p className="text-sm text-[var(--muted-foreground)]">
              هنوز دسته بندی ای ثبت نشده است
            </p>
          </div>
        )}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent dir="rtl" className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "ویرایش دسته بندی" : "افزودن دسته بندی"}
            </DialogTitle>
            <DialogDescription>
              اطلاعات دسته بندی را وارد کنید.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="category-name">نام دسته بندی</Label>
              <Input
                id="category-name"
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="مثلا موبایل"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category-slug">Slug</Label>
              <Input
                id="category-slug"
                dir="ltr"
                value={form.slug}
                onChange={(e) =>
                  setForm({ ...form, slug: e.target.value })
                }
                placeholder="mobile"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category-parent">دسته بندی والد</Label>
              <select
                id="category-parent"
                value={form.parentId}
                onChange={(e) =>
                  setForm({ ...form, parentId: e.target.value })
                }
                className="h-10 w-full rounded-md border border-[var(--input)] bg-[var(--background)] px-3 text-sm text-[var(--foreground)] outline-none focus:ring-2 focus:ring-[var(--ring)]"
              >
                <option value="">بدون والد (دسته اصلی)</option>
                {categoryOptions.map(({ category, depth }) => (
                  <option key={category.id} value={category.id}>
                    {"— ".repeat(depth)}
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDialogOpen(false)}
              disabled={isSaving}
            >
              انصراف
            </Button>
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "در حال ذخیره..." : "ذخیره"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  );
}
