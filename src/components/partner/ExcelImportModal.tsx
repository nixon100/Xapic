import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { 
  X, 
  Upload, 
  FileSpreadsheet, 
  Download, 
  Check, 
  AlertCircle, 
  Sparkles, 
  Trash2,
  Layers,
  Database,
  ArrowRight
} from 'lucide-react';
import { VendorProduct, ProductSpecSection, ProductColor, Gender } from '../../types';
import { bulkUpsertProducts } from '../../services/api';
import { getProductSubcategory } from '../../data/categories';

interface ExcelImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: (newProducts: VendorProduct[]) => void;
}

const DEFAULT_TIRUPPUR_STANDARDS = {
  brand: 'XAPIC Kids Tiruppur',
  fabric: '100% Pure Combed Cotton (Zero Synthetic Fillers)',
  gsm: 220,
  preWash: 'Enzyme Bio-Washed (Anti-Shrink Guarantee)',
  care: 'Machine wash at 30°C, Wash inside out with mild detergent, Do not bleach, Warm iron on reverse',
  country: 'India',
  manufacturer: 'XAPIC Apparels Private Limited, Unit #4, Avinashi Road, Tiruppur, Tamil Nadu - 641603',
  packer: 'XAPIC Logistics Center, Tiruppur SME Cluster Hub #XP-882',
  netQty: '1 Piece',
  customerCare: 'support@xapickids.com | +91 98421 88200',
  defaultImage: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=700&auto=format&fit=crop'
};

export const ExcelImportModal: React.FC<ExcelImportModalProps> = ({
  isOpen,
  onClose,
  onImportComplete
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [parsedProducts, setParsedProducts] = useState<VendorProduct[]>([]);
  const [parseError, setParseError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // 1. Download Sample Excel Template
  const handleDownloadTemplate = () => {
    const templateData = [
      {
        'Title': 'Pure Combed Cotton Graphic Hoodie',
        'Category': 'boys',
        'Subcategory': 'hoodies',
        'SKU': 'XAP-B201-HOOD',
        'Brand': 'XAPIC Kids Tiruppur',
        'Price': 999,
        'Original MRP': 1499,
        'Cost Price': 380,
        'Tag': '100% Organic',
        'Stock': 120,
        'Sizes': '2-3Y, 4-5Y, 6-7Y, 8-9Y, 10-12Y',
        'Colors': 'Classic Black, Navy Blue, Warm Amber',
        'Image URL': 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=700&auto=format&fit=crop',
        'Fabric': '100% Pure Combed Cotton',
        'GSM': 240,
        'Description': 'Crafted in Tiruppur from long-staple combed cotton with zero synthetic fillers.',
        'Fit': 'Regular / Comfort Fit',
        'Neck': 'Hooded / Drawcord',
        'Sleeve': 'Full Sleeve / Ribbed Hem',
        'Pattern': 'Graphic Streetwear Minimal',
        'Closure': 'Slip-on / Elastic',
        'Sales Package': '1 N Organic Cotton Hoodie',
        'Pack of': '1',
        'Pre-Wash Condition': 'Enzyme Bio-Washed (Anti-Shrink Guarantee)',
        'Fabric Care': 'Machine wash at 30°C with mild detergent'
      },
      {
        'Title': 'Stretch Cotton Chino Trousers',
        'Category': 'boys',
        'Subcategory': 'trousers',
        'SKU': 'XAP-B302-TROU',
        'Brand': 'XAPIC Kids Tiruppur',
        'Price': 849,
        'Original MRP': 1299,
        'Cost Price': 340,
        'Tag': 'Factory Direct',
        'Stock': 80,
        'Sizes': '2-3Y, 4-5Y, 6-7Y, 8-9Y',
        'Colors': 'Khaki Beige, Navy Blue, Olive Green',
        'Image URL': 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?q=80&w=700&auto=format&fit=crop',
        'Fabric': '98% Combed Cotton, 2% Elastane Twill',
        'GSM': 210,
        'Description': 'Tailored chinos with flexible waistband and reinforced knee panels.',
        'Fit': 'Slim Comfort Fit',
        'Neck': 'Regular Waist / Elastic',
        'Sleeve': 'Full Length Ankle Hem',
        'Pattern': 'Solid Twill Weave',
        'Closure': 'Button & Elastic Drawstring',
        'Sales Package': '1 N Cotton Chino Trouser',
        'Pack of': '1',
        'Pre-Wash Condition': 'Enzyme Washed & Pre-Shrunk',
        'Fabric Care': 'Machine wash cold'
      },
      {
        'Title': 'Pastel Floral Ruffle Tiered Dress',
        'Category': 'girls',
        'Subcategory': 'dresses',
        'SKU': 'XAP-G104-DRES',
        'Brand': 'XAPIC Kids Tiruppur',
        'Price': 1099,
        'Original MRP': 1599,
        'Cost Price': 420,
        'Tag': 'Festive Edit',
        'Stock': 95,
        'Sizes': '2-3Y, 4-5Y, 6-7Y, 8-9Y',
        'Colors': 'Blush Peach, Lavender, Mint Green',
        'Image URL': 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=700&auto=format&fit=crop',
        'Fabric': 'Fine Cotton Lawn with Mulmul Lining',
        'GSM': 180,
        'Description': 'Breathable festive tiered dress with delicate hand-stitched smocking and skin-safe seams.',
        'Fit': 'Comfort Flared Fit',
        'Neck': 'Round Neck / Flutter Collar',
        'Sleeve': 'Short Flutter Sleeve',
        'Pattern': 'Floral Ditsy',
        'Closure': 'Back Placket / Horn Button',
        'Sales Package': '1 N Tiered Cotton Sundress',
        'Pack of': '1',
        'Pre-Wash Condition': 'Pre-Shrunk Bio-Washed',
        'Fabric Care': 'Gentle machine wash inside out'
      },
      {
        'Title': 'Seamless Kids Active Sport Bracer & Crop Top',
        'Category': 'girls',
        'Subcategory': 'sportswear',
        'SKU': 'XAP-G160-SPRT',
        'Brand': 'XAPIC Kids Tiruppur',
        'Price': 699,
        'Original MRP': 1099,
        'Cost Price': 260,
        'Tag': 'Activewear',
        'Stock': 75,
        'Sizes': '4-5Y, 6-7Y, 8-9Y, 10-12Y',
        'Colors': 'Teal Wave, Coral Sunset, Obsidian Black',
        'Image URL': 'https://images.unsplash.com/photo-1517445312882-bc9910d016b7?q=80&w=700&auto=format&fit=crop',
        'Fabric': '92% Organic Combed Cotton, 8% Spandex',
        'GSM': 230,
        'Description': 'Ergonomic athletic sport bracer top tailored with friction-free flatlock seams.',
        'Fit': 'Snug Ergonomic Athletic Fit',
        'Neck': 'Scoop Neck / Wide Shoulder Straps',
        'Sleeve': 'Sleeveless / Wide Armhole',
        'Pattern': 'Athletic Solid Minimal',
        'Closure': 'Slip-on Elastic Underband',
        'Sales Package': '1 N Active Sport Bracer Top',
        'Pack of': '1',
        'Pre-Wash Condition': 'Pre-Shrunk Bio-Washed',
        'Fabric Care': 'Machine wash cold at 30°C'
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Products');

    // Generate buffer & trigger download
    XLSX.writeFile(workbook, 'XAPIC_Products_Import_Template.xlsx');
  };

  // Helper to parse comma-separated sizes
  const parseSizes = (val: any): string[] => {
    if (!val) return ['2-3Y', '4-5Y', '6-7Y', '8-9Y'];
    if (Array.isArray(val)) return val;
    return String(val)
      .split(/[,;|]/)
      .map(s => s.trim())
      .filter(s => s.length > 0);
  };

  // Helper to parse colors
  const parseColors = (val: any): ProductColor[] => {
    if (!val) {
      return [
        { name: 'Tiruppur Teal', hex: '#0B4A56' },
        { name: 'Warm Amber', hex: '#F59E0B' },
        { name: 'Classic Black', hex: '#18181B' }
      ];
    }
    const colorNames = String(val).split(/[,;|]/).map(c => c.trim()).filter(Boolean);
    const paletteMap: Record<string, string> = {
      black: '#18181B',
      navy: '#1E293B',
      blue: '#2563EB',
      amber: '#F59E0B',
      teal: '#0B4A56',
      olive: '#3F4E3C',
      grey: '#94A3B8',
      white: '#F8FAFC',
      maroon: '#7F1D1D',
      pink: '#F43F5E',
      peach: '#FB923C',
      lavender: '#A855F7',
      green: '#10B981'
    };

    return colorNames.map((name) => {
      const lower = name.toLowerCase();
      let hex = '#0B4A56';
      for (const [key, colorHex] of Object.entries(paletteMap)) {
        if (lower.includes(key)) {
          hex = colorHex;
          break;
        }
      }
      return { name, hex };
    });
  };

  // 2. Parse Excel File
  const processExcelFile = async (selectedFile: File) => {
    setFile(selectedFile);
    setParseError(null);
    setIsProcessing(true);

    try {
      const data = await selectedFile.arrayBuffer();
      const workbook = XLSX.read(data, { type: 'array' });
      const firstSheetName = workbook.SheetNames[0];

      if (!firstSheetName) {
        throw new Error('No sheets found in Excel file');
      }

      const worksheet = workbook.Sheets[firstSheetName];
      const rawRows: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

      if (!rawRows || rawRows.length === 0) {
        throw new Error('Sheet is empty. Please add rows with product data.');
      }

      const productsMapped: VendorProduct[] = rawRows.map((row, index) => {
        // Resolve flexible column headers
        const title = row['Title'] || row['title'] || row['Product Title'] || row['Name'] || row['Product Name'] || `Tiruppur Style #${index + 1}`;
        const rawCategory = (row['Category'] || row['category'] || row['Gender'] || 'boys').toString().toLowerCase();
        const category: Gender = rawCategory.includes('girl') ? 'girls' : 'boys';
        const brand = row['Brand'] || row['brand'] || DEFAULT_TIRUPPUR_STANDARDS.brand;
        const sku = (row['SKU'] || row['sku'] || row['Style Code'] || `XAP-${category === 'boys' ? 'B' : 'G'}${100 + index}`).toString().trim().toUpperCase();
        const price = Number(row['Price'] || row['price'] || row['Selling Price']) || 799;
        const originalPrice = Number(row['Original MRP'] || row['MRP'] || row['originalPrice'] || row['Original Price']) || Math.round(price * 1.35);
        const costPrice = Number(row['Cost Price'] || row['costPrice'] || row['Cost']) || Math.round(price * 0.42);
        const tag = (row['Tag'] || row['tag'] || row['Badge'] || '100% Organic').toString().trim();
        const stockTotal = Number(row['Stock'] || row['stock'] || row['Total Stock'] || row['Units']) || 100;
        const sizes = parseSizes(row['Sizes'] || row['sizes']);
        const colors = parseColors(row['Colors'] || row['colors']);
        const image = (row['Image URL'] || row['Image'] || row['image'] || row['Photo'] || DEFAULT_TIRUPPUR_STANDARDS.defaultImage).toString().trim();
        const fabric = (row['Fabric'] || row['fabric'] || row['Material'] || DEFAULT_TIRUPPUR_STANDARDS.fabric).toString().trim();
        const gsm = Number(row['GSM'] || row['gsm'] || row['Weight']) || 220;
        const description = (row['Description'] || row['description'] || 'Tailored with combed long-staple cotton at Tiruppur knitwear looms.').toString().trim();

        // Subcategory resolution
        const rawSub = (row['Subcategory'] || row['subcategory'] || row['Section'] || row['Type'] || '').toString().toLowerCase().trim();
        const subcategory = rawSub || getProductSubcategory({ title, tag, description, category });

        // Additional specifications
        const fit = row['Fit'] || row['fit'] || 'Regular / Comfort Fit';
        const neck = row['Neck'] || row['neck'] || 'Round Neck / Ribbed Collar';
        const sleeve = row['Sleeve'] || row['sleeve'] || 'Full Sleeve / Comfort Hem';
        const pattern = row['Pattern'] || row['pattern'] || tag || 'Bestseller';
        const closure = row['Closure'] || row['closure'] || 'Slip-on / Elastic';
        const salesPackage = row['Sales Package'] || row['salesPackage'] || `1 N ${title}`;
        const packOf = (row['Pack of'] || row['packOf'] || '1').toString();
        const preWashCondition = row['Pre-Wash Condition'] || row['preWash'] || DEFAULT_TIRUPPUR_STANDARDS.preWash;
        const fabricCare = row['Fabric Care'] || row['care'] || DEFAULT_TIRUPPUR_STANDARDS.care;
        const countryOfOrigin = row['Country of Origin'] || row['country'] || DEFAULT_TIRUPPUR_STANDARDS.country;
        const manufacturer = row['Manufacturer'] || row['manufacturer'] || DEFAULT_TIRUPPUR_STANDARDS.manufacturer;
        const packer = row['Packer'] || row['packer'] || DEFAULT_TIRUPPUR_STANDARDS.packer;
        const netQuantity = row['Net Quantity'] || row['netQuantity'] || DEFAULT_TIRUPPUR_STANDARDS.netQty;

        // Size stock distribution
        const perSizeStock = Math.max(5, Math.floor(stockTotal / (sizes.length || 1)));
        const sizeStock: Record<string, number> = {};
        sizes.forEach(s => { sizeStock[s] = perSizeStock; });

        // Highlights list
        const highlights = [
          `Fabric: ${fabric} (Skin-safe & Bio-washed)`,
          `Sleeve & Fit: ${fit} tailored specifically for active kids`,
          `Pattern & Design: ${pattern} with double-stitched reinforced seams`,
          `Hypoallergenic: Tested zero-itch interior labels and gentle cuffs`,
          `Care: ${fabricCare}`
        ];

        // Structured Specs
        const specs: ProductSpecSection[] = [
          {
            title: 'In The Box',
            items: [
              { label: 'Sales Package', value: salesPackage },
              { label: 'Pack of', value: packOf }
            ]
          },
          {
            title: 'General Details',
            items: [
              { label: 'Brand', value: brand },
              { label: 'Style Code', value: sku },
              { label: 'Ideal For', value: `${category === 'boys' ? 'Boys' : 'Girls'} / Unisex Kids` },
              { label: 'Fit', value: fit },
              { label: 'Fabric', value: fabric },
              { label: 'Neck', value: neck },
              { label: 'Sleeve', value: sleeve },
              { label: 'Pattern', value: pattern },
              { label: 'Closure', value: closure }
            ]
          },
          {
            title: 'Fabric & Care Information',
            items: [
              { label: 'Fabric Composition', value: fabric },
              { label: 'Fabric Weight', value: `${gsm} GSM Heavyweight Durable Knit` },
              { label: 'Pre-Wash Condition', value: preWashCondition },
              { label: 'Fabric Care', value: fabricCare }
            ]
          },
          {
            title: 'Manufacturing & Compliance',
            items: [
              { label: 'Country of Origin', value: countryOfOrigin },
              { label: 'Manufacturer', value: manufacturer },
              { label: 'Packer', value: packer },
              { label: 'Net Quantity', value: netQuantity },
              { label: 'Customer Care', value: DEFAULT_TIRUPPUR_STANDARDS.customerCare }
            ]
          }
        ];

        return {
          id: `excel-${sku.toLowerCase().replace(/[^a-z0-9]/g, '-')}-${Date.now()}-${index}`,
          title,
          brand,
          category,
          genderLabel: category === 'boys' ? 'Boys' : 'Girls',
          subcategory,
          price,
          originalPrice,
          costPrice,
          tag,
          sizes,
          colors,
          rating: 4.8,
          reviewsCount: Math.floor(12 + Math.random() * 45),
          image,
          images: [image],
          description,
          longDescription: `${description} Precision tailored at Tiruppur looms with high-density combed yarn. Bio-washed for anti-shrink longevity.`,
          highlights,
          specs,
          sku,
          fabric,
          gsm,
          stockTotal,
          sizeStock,
          status: 'active',
          unitsSold: 0,
          batchNumber: `TP-EXCEL-BATCH-${Math.floor(100 + Math.random() * 899)}`,
          createdAt: new Date().toISOString().split('T')[0],
          salesPackage,
          packOf,
          idealFor: `${category === 'boys' ? 'Boys' : 'Girls'} / Unisex Kids`,
          fit,
          neck,
          sleeve,
          pattern,
          closure,
          fabricComposition: fabric,
          fabricWeight: `${gsm} GSM Heavyweight Knit`,
          preWashCondition,
          fabricCare,
          countryOfOrigin,
          manufacturer,
          packer,
          netQuantity,
          customerCare: DEFAULT_TIRUPPUR_STANDARDS.customerCare
        };
      });

      setParsedProducts(productsMapped);
      setIsProcessing(false);
    } catch (err: any) {
      console.error('Error parsing excel sheet:', err);
      setParseError(err?.message || 'Failed to parse Excel file. Please ensure valid columns.');
      setIsProcessing(false);
    }
  };

  // Drag and Drop handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processExcelFile(e.dataTransfer.files[0]);
    }
  };

  // 3. Confirm and Save to MongoDB
  const handleSaveToMongoDB = async () => {
    if (parsedProducts.length === 0) return;
    setIsProcessing(true);
    setImportStatus(`Saving ${parsedProducts.length} styles to MongoDB database...`);

    try {
      const res = await bulkUpsertProducts(parsedProducts);
      if (res.success) {
        setImportStatus(`✅ Successfully imported ${parsedProducts.length} products to MongoDB!`);
        setTimeout(() => {
          onImportComplete(parsedProducts);
          onClose();
        }, 1200);
      } else {
        throw new Error(res.message || 'Bulk upload failed');
      }
    } catch (err: any) {
      setParseError(`Database sync error: ${err?.message || 'Check MongoDB connection'}`);
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-[#072D36] border border-white/15 rounded-3xl shadow-2xl flex flex-col max-h-[92vh] overflow-hidden text-white font-sans">
        
        {/* MODAL HEADER */}
        <div className="px-6 py-4.5 bg-[#052229] border-b border-white/10 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shadow-inner">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-display font-bold text-white tracking-wide">
                  Bulk Import Products via Excel
                </h2>
                <span className="text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-400/30">
                  MongoDB Cloud Sync
                </span>
              </div>
              <p className="text-xs text-white/60">
                Upload `.xlsx`, `.xls`, or `.csv` catalog files to import multiple products in 1-click
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Download Template Button */}
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/15 shadow-xs transition-all cursor-pointer"
              title="Download pre-formatted Excel template"
            >
              <Download className="w-3.5 h-3.5 text-cyan-300" />
              <span>Download Excel Template</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 text-white/70 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* DRAG & DROP UPLOAD ZONE (When no file is selected yet) */}
          {!file && (
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`p-8 sm:p-12 border-2 border-dashed rounded-3xl text-center cursor-pointer transition-all flex flex-col items-center justify-center space-y-3 ${
                isDragging
                  ? 'border-amber-400 bg-amber-500/10 scale-[1.01]'
                  : 'border-white/20 bg-[#052229]/60 hover:border-amber-400/50 hover:bg-[#052229]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx, .xls, .csv"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files && e.target.files[0]) {
                    processExcelFile(e.target.files[0]);
                  }
                }}
              />

              <div className="w-16 h-16 rounded-3xl bg-amber-500/15 border border-amber-400/30 flex items-center justify-center text-amber-300 shadow-md">
                <Upload className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-base font-bold text-white">
                  Drop your Excel spreadsheet here, or <span className="text-amber-300 underline underline-offset-4">browse files</span>
                </h3>
                <p className="text-xs text-white/50 mt-1">
                  Supports Microsoft Excel (.xlsx, .xls) and CSV (.csv) files
                </p>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-center gap-3 text-[11px] text-white/60">
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Auto-maps Title, SKU, Price & Stock
                </span>
                <span className="text-white/30">&bull;</span>
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Applies Tiruppur Quality Specs
                </span>
                <span className="text-white/30">&bull;</span>
                <span className="flex items-center gap-1">
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  Direct MongoDB Cloud Upsert
                </span>
              </div>
            </div>
          )}

          {/* PARSE ERROR BANNER */}
          {parseError && (
            <div className="p-4 bg-rose-500/20 border border-rose-400/40 rounded-2xl text-rose-200 text-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{parseError}</span>
              </div>
              <button
                type="button"
                onClick={() => { setParseError(null); setFile(null); setParsedProducts([]); }}
                className="text-white underline font-semibold cursor-pointer"
              >
                Try Again
              </button>
            </div>
          )}

          {/* IMPORT STATUS TOAST */}
          {importStatus && (
            <div className="p-4 bg-emerald-500/20 border border-emerald-400/40 rounded-2xl text-emerald-200 text-xs flex items-center gap-2 animate-in fade-in">
              <Database className="w-4 h-4 text-emerald-400 shrink-0 animate-pulse" />
              <span className="font-semibold">{importStatus}</span>
            </div>
          )}

          {/* PARSED PRODUCTS PREVIEW TABLE */}
          {file && parsedProducts.length > 0 && (
            <div className="space-y-4">
              
              {/* File Info Strip */}
              <div className="p-4 bg-[#052229] rounded-2xl border border-white/10 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
                    <FileSpreadsheet className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      <span>{file.name}</span>
                      <span className="text-[10px] font-mono text-white/50">({Math.round(file.size / 1024)} KB)</span>
                    </div>
                    <p className="text-[11px] text-emerald-300 font-medium">
                      ✓ {parsedProducts.length} products parsed and ready to save to database
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => { setFile(null); setParsedProducts([]); }}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-rose-500/20 hover:text-rose-300 text-white/60 text-xs transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Choose Different File</span>
                  </button>
                </div>
              </div>

              {/* Products Preview List */}
              <div className="bg-[#052229] rounded-2xl border border-white/10 overflow-hidden">
                <div className="px-4 py-3 bg-[#04171C] border-b border-white/10 flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Parsed Products Preview ({parsedProducts.length})
                  </span>
                  <span className="text-[11px] text-white/50">
                    Review specifications before committing to MongoDB
                  </span>
                </div>

                <div className="max-h-72 overflow-y-auto divide-y divide-white/5">
                  {parsedProducts.map((p, idx) => (
                    <div key={idx} className="p-3.5 hover:bg-white/5 transition-colors flex items-center gap-3 text-xs">
                      <div className="w-12 h-14 rounded-lg overflow-hidden bg-black/40 border border-white/10 shrink-0">
                        <img src={p.image} alt={p.title} className="w-full h-full object-cover" />
                      </div>

                      <div className="flex-1 min-w-0 space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold text-cyan-300 uppercase">{p.sku}</span>
                          <span className={`text-[10px] px-2 py-0.2 rounded-full font-bold uppercase ${
                            p.category === 'boys' ? 'bg-amber-500/20 text-amber-300' : 'bg-rose-500/20 text-rose-300'
                          }`}>
                            {p.genderLabel}
                          </span>
                          {p.subcategory && (
                            <span className="text-[10px] px-2 py-0.2 rounded-full font-medium bg-cyan-500/20 text-cyan-300 capitalize border border-cyan-500/30">
                              {p.subcategory}
                            </span>
                          )}
                          <span className="text-[10px] text-white/40">&bull;</span>
                          <span className="text-[10px] text-emerald-400">{p.tag}</span>
                        </div>
                        <div className="font-bold text-white truncate text-sm">{p.title}</div>
                        <div className="text-[11px] text-white/50 truncate">
                          Fabric: {p.fabric} ({p.gsm} GSM) &bull; Sizes: {p.sizes.join(', ')} &bull; Stock: {p.stockTotal} pcs
                        </div>
                      </div>

                      <div className="text-right shrink-0 font-mono">
                        <div className="text-sm font-bold text-amber-300">₹{p.price}</div>
                        <div className="text-[11px] text-white/40 line-through">₹{p.originalPrice}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

        {/* MODAL FOOTER */}
        <div className="px-6 py-4 bg-[#052229] border-t border-white/10 flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-bold text-white/70 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
          >
            Cancel
          </button>

          {file && parsedProducts.length > 0 && (
            <button
              type="button"
              disabled={isProcessing}
              onClick={handleSaveToMongoDB}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:brightness-110 text-[#072D36] font-display uppercase tracking-wider shadow-lg shadow-emerald-500/20 transition-all cursor-pointer disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-[#072D36] border-t-transparent rounded-full animate-spin" />
                  <span>Saving to MongoDB...</span>
                </>
              ) : (
                <>
                  <Database className="w-4 h-4 fill-current" />
                  <span>Import {parsedProducts.length} Products to MongoDB</span>
                </>
              )}
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
