import React, { useState } from 'react';
import { Edit2, Plus, Star, Trash2, X } from 'lucide-react';
import { useStore } from '../../stores/useStore';
import { formatEurCents } from '../../features/pricing/pricingEngine';
import { IMAGE_PATHS } from '../../data/seedData';
import { usePageMeta } from '../../utils/formatters';
import type {
  DiamondShapeId,
  GoldPurity,
  JewelleryCategory,
  MetalColour,
  Product,
} from '../../types';

const IMAGE_OPTIONS = Object.entries(IMAGE_PATHS).filter(([k]) => !k.startsWith('hero') && !k.startsWith('editorial'));

export const AdminProductsPage: React.FC = () => {
  const { language, products, createProduct, updateProduct, deleteProduct } = useStore();
  usePageMeta('Admin Products', 'Manage MANOV ready-to-ship products.');

  const [editing, setEditing] = useState<Product | null>(null);
  const [isCreating, setIsCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);

  const [nameEn, setNameEn] = useState('');
  const [nameDe, setNameDe] = useState('');
  const [category, setCategory] = useState<JewelleryCategory>('engagement-rings');
  const [priceEur, setPriceEur] = useState('2490');
  const [metalColour, setMetalColour] = useState<MetalColour>('yellow-gold');
  const [goldPurity, setGoldPurity] = useState<GoldPurity>('18K');
  const [diamondShape, setDiamondShape] = useState<DiamondShapeId>('round');
  const [caratWeight, setCaratWeight] = useState('1.5');
  const [inventoryQty, setInventoryQty] = useState('3');
  const [featured, setFeatured] = useState(false);
  const [image, setImage] = useState(IMAGE_PATHS.ringSolitaireYg);
  const [descEn, setDescEn] = useState('');

  const openCreate = () => {
    setEditing(null);
    setNameEn('');
    setNameDe('');
    setCategory('engagement-rings');
    setPriceEur('2490');
    setMetalColour('yellow-gold');
    setGoldPurity('18K');
    setDiamondShape('round');
    setCaratWeight('1.5');
    setInventoryQty('3');
    setFeatured(false);
    setImage(IMAGE_PATHS.ringSolitaireYg);
    setDescEn('Hand-finished lab-grown diamond jewellery piece from the Vienna collection.');
    setIsCreating(true);
  };

  const openEdit = (p: Product) => {
    setIsCreating(false);
    setEditing(p);
    setNameEn(p.name.en);
    setNameDe(p.name.de);
    setCategory(p.category);
    setPriceEur(String(Math.round(p.priceCents / 100)));
    setMetalColour(p.metalColour);
    setGoldPurity(p.goldPurity);
    setDiamondShape(p.diamondShape);
    setCaratWeight(String(p.caratWeight));
    setInventoryQty(String(p.inventoryQty));
    setFeatured(p.featured);
    setImage(p.images[0] ?? IMAGE_PATHS.ringSolitaireYg);
    setDescEn(p.description.en);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cents = Math.max(10000, Math.round(Number(priceEur) * 100));
    const qty = Math.max(0, Math.round(Number(inventoryQty)));
    const carat = Math.max(0.1, Number(caratWeight) || 1.0);

    if (editing) {
      updateProduct(editing.id, {
        name: { en: nameEn.trim(), de: nameDe.trim() || nameEn.trim() },
        category,
        priceCents: cents,
        metalColour,
        goldPurity,
        diamondShape,
        caratWeight: carat,
        inventoryQty: qty,
        featured,
        images: [image],
        description: { en: descEn.trim(), de: descEn.trim() },
      });
      setEditing(null);
    } else if (isCreating) {
      const slug = `${nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
      createProduct({
        slug,
        name: { en: nameEn.trim(), de: nameDe.trim() || nameEn.trim() },
        category,
        description: { en: descEn.trim(), de: descEn.trim() },
        priceCents: cents,
        images: [image],
        metalColour,
        availableMetals: [metalColour],
        goldPurity,
        diamondShape,
        caratWeight: carat,
        diamondColour: 'E',
        diamondClarity: 'VVS2',
        availableSizes: category === 'engagement-rings' ? ['50', '52', '54'] : ['One Size'],
        supportsEngraving: category === 'engagement-rings',
        inventoryQty: qty,
        availability: qty <= 0 ? 'out-of-stock' : qty <= 2 ? 'low-stock' : 'in-stock',
        featured,
        estimatedDispatchDays: [2, 4],
      });
      setIsCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-serif text-3xl text-charcoal">
            {language === 'de' ? 'Produktkatalog' : 'Product Management'} ({products.length})
          </h2>
          <p className="text-xs text-stone">
            {language === 'de'
              ? 'Änderungen werden sofort im Storefront sichtbar.'
              : 'Changes immediately update the live demonstration storefront.'}
          </p>
        </div>
        <button type="button" onClick={openCreate} className="btn-primary gap-2 py-2.5 px-5">
          <Plus className="w-4 h-4" />
          {language === 'de' ? 'Neues Produkt' : 'Add Product'}
        </button>
      </div>

      <div className="bg-white border border-champagne/60 overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse">
          <thead>
            <tr className="border-b border-champagne text-[10px] uppercase tracking-editorial text-stone bg-ivory/60">
              <th className="p-3.5">Product</th>
              <th className="p-3.5">Category</th>
              <th className="p-3.5">Price</th>
              <th className="p-3.5">Stock</th>
              <th className="p-3.5">Featured</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-champagne/40">
            {products.map((p) => (
              <tr key={p.id} className="hover:bg-ivory/40">
                <td className="p-3.5">
                  <div className="flex items-center gap-3">
                    <img src={p.images[0]} alt="" className="w-10 h-10 object-cover bg-ivory" />
                    <div>
                      <p className="font-medium text-charcoal">{p.name[language]}</p>
                      <p className="text-[11px] text-stone">
                        {p.goldPurity} · {p.caratWeight.toFixed(2)} ct · {p.diamondShape}
                      </p>
                    </div>
                  </div>
                </td>
                <td className="p-3.5 capitalize text-stone">{p.category.replace('-', ' ')}</td>
                <td className="p-3.5 font-medium">{formatEurCents(p.priceCents, language)}</td>
                <td className="p-3.5">
                  <span
                    className={`px-2 py-0.5 text-[10px] uppercase ${
                      p.inventoryQty === 0
                        ? 'bg-red-100 text-red-800'
                        : p.inventoryQty <= 2
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-emerald-50 text-emerald-800'
                    }`}
                  >
                    {p.inventoryQty} ({p.availability})
                  </span>
                </td>
                <td className="p-3.5">
                  <button
                    type="button"
                    onClick={() => updateProduct(p.id, { featured: !p.featured })}
                    aria-label="Toggle featured"
                    className="p-1"
                  >
                    <Star
                      className={`w-4 h-4 ${
                        p.featured ? 'fill-gold text-gold' : 'text-champagne'
                      }`}
                    />
                  </button>
                </td>
                <td className="p-3.5 text-right space-x-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="p-1.5 text-stone hover:text-charcoal"
                    aria-label="Edit product"
                  >
                    <Edit2 className="w-4 h-4 inline" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(p)}
                    className="p-1.5 text-stone hover:text-red-700"
                    aria-label="Delete product"
                  >
                    <Trash2 className="w-4 h-4 inline" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Create / Edit Modal */}
      {(isCreating || editing) && (
        <div className="fixed inset-0 z-50 bg-charcoal/55 flex items-center justify-center p-4">
          <form
            onSubmit={handleSave}
            className="bg-ivory border border-champagne max-w-xl w-full p-6 sm:p-8 max-h-[90vh] overflow-y-auto space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setEditing(null);
              }}
              className="absolute top-4 right-4 text-stone hover:text-charcoal"
            >
              <X className="w-5 h-5" />
            </button>
            <h3 className="font-serif text-2xl">
              {editing ? 'Edit Product' : 'Create Product'}
            </h3>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="label-luxury">Name (EN) *</label>
                <input
                  required
                  className="input-luxury py-2 text-xs"
                  value={nameEn}
                  onChange={(e) => setNameEn(e.target.value)}
                />
              </div>
              <div>
                <label className="label-luxury">Name (DE)</label>
                <input
                  className="input-luxury py-2 text-xs"
                  value={nameDe}
                  onChange={(e) => setNameDe(e.target.value)}
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="label-luxury">Category</label>
                <select
                  className="input-luxury py-2 text-xs"
                  value={category}
                  onChange={(e) => setCategory(e.target.value as JewelleryCategory)}
                >
                  <option value="engagement-rings">Engagement Rings</option>
                  <option value="earrings">Earrings</option>
                  <option value="necklaces">Necklaces</option>
                  <option value="bracelets">Bracelets</option>
                  <option value="tennis-jewellery">Tennis Jewellery</option>
                </select>
              </div>
              <div>
                <label className="label-luxury">Price (EUR) *</label>
                <input
                  required
                  type="number"
                  min={100}
                  className="input-luxury py-2 text-xs"
                  value={priceEur}
                  onChange={(e) => setPriceEur(e.target.value)}
                />
              </div>
              <div>
                <label className="label-luxury">Stock Qty *</label>
                <input
                  required
                  type="number"
                  min={0}
                  className="input-luxury py-2 text-xs"
                  value={inventoryQty}
                  onChange={(e) => setInventoryQty(e.target.value)}
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="label-luxury">Metal</label>
                <select
                  className="input-luxury py-2 text-xs"
                  value={metalColour}
                  onChange={(e) => setMetalColour(e.target.value as MetalColour)}
                >
                  <option value="yellow-gold">Yellow Gold</option>
                  <option value="white-gold">White Gold</option>
                  <option value="rose-gold">Rose Gold</option>
                </select>
              </div>
              <div>
                <label className="label-luxury">Purity</label>
                <select
                  className="input-luxury py-2 text-xs"
                  value={goldPurity}
                  onChange={(e) => setGoldPurity(e.target.value as GoldPurity)}
                >
                  <option value="14K">14K</option>
                  <option value="18K">18K</option>
                </select>
              </div>
              <div>
                <label className="label-luxury">Carat</label>
                <input
                  type="number"
                  step="0.05"
                  min="0.1"
                  className="input-luxury py-2 text-xs"
                  value={caratWeight}
                  onChange={(e) => setCaratWeight(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label className="label-luxury">Product Photograph</label>
              <select
                className="input-luxury py-2 text-xs"
                value={image}
                onChange={(e) => setImage(e.target.value)}
              >
                {IMAGE_OPTIONS.map(([key, path]) => (
                  <option key={key} value={path}>
                    {key}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="label-luxury">Description</label>
              <textarea
                rows={2}
                className="input-luxury text-xs"
                value={descEn}
                onChange={(e) => setDescEn(e.target.value)}
              />
            </div>
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="accent-charcoal"
              />
              Featured on Homepage
            </label>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setIsCreating(false);
                  setEditing(null);
                }}
                className="btn-secondary py-2 px-4"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary py-2 px-5">
                Save Product
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirm */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 bg-charcoal/55 flex items-center justify-center p-4">
          <div className="bg-ivory border border-champagne max-w-sm w-full p-6">
            <h3 className="font-serif text-2xl mb-2">Delete Product?</h3>
            <p className="text-xs text-stone mb-6">
              Remove <strong>{deleteTarget.name[language]}</strong> from the demonstration catalogue?
            </p>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="btn-secondary py-2 px-4"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteProduct(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="btn-primary bg-red-800 hover:bg-red-900 py-2 px-4"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
