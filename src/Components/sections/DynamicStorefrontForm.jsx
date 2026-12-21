import React from 'react';
import { FiChevronDown, FiCheck } from 'react-icons/fi';
import { Maximize2, AlignJustify, AlignCenter } from 'lucide-react';

export const DynamicStorefrontForm = ({
  customSections = [],
  formValues = {},
  onValueChange
}) => {
  if (!customSections || customSections.length === 0) return null;

  return (
    <div className="space-y-6">
      {customSections.map((sec, sIdx) => {
        if (sec.enabled === false) return null;
        const activeFields = (sec.fields || []).filter(f => f.enabled !== false);
        if (activeFields.length === 0) return null;

        return (
          <div key={sec.id || sIdx} className="space-y-4">
            {/* Section Title Header */}
            {sec.title && (
              <div className="border-b border-slate-200/80 pb-2">
                <h3 className="font-bold text-[14px] text-slate-900 uppercase tracking-wide flex items-center gap-2 m-0">
                  <span className="w-2 h-2 rounded-full bg-[#025afc]"></span>
                  {sec.title}
                </h3>
              </div>
            )}

            {/* Section Fields Rendered in 2-Column Responsive Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 items-start">
              {activeFields.map((field, fIdx) => {
                const fieldId = field.id || `f_${fIdx}`;
                const currentValue = formValues[fieldId] !== undefined ? formValues[fieldId] : (field.defaultValue || '');
                const isWideControl = ['radio', 'checkbox', 'orientation'].includes(field.type);

                return (
                  <div key={fieldId} className={`space-y-1.5 ${isWideControl ? 'sm:col-span-2' : ''}`}>
                    {/* Field Label / Title */}
                    <div className="flex items-center justify-between">
                      <label className="block text-[13.5px] font-bold text-slate-800">
                        {field.label}
                        {field.required && <span className="text-red-500 ml-1">*</span>}
                      </label>
                    </div>

                    {/* CONTROL TYPE 1: DROPDOWN */}
                    {field.type === 'dropdown' && (
                      <div className="relative">
                        <select
                          value={currentValue}
                          onChange={(e) => onValueChange(fieldId, e.target.value, field)}
                          className="w-full min-h-[46px] bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 pr-10 text-[14px] font-semibold text-slate-800 appearance-none focus:outline-none focus:border-[#025afc] focus:ring-2 focus:ring-[#025afc]/10 shadow-2xs cursor-pointer transition-colors"
                        >
                          {(!field.options || field.options.length === 0) ? (
                            <option value="">No options configured</option>
                          ) : (
                            field.options.map((opt, oIdx) => {
                              const optVal = opt.value || opt.label || opt;
                              const optLabel = opt.label || opt.value || opt;
                              const priceMod = opt.priceModifier ? ` (+₹${opt.priceModifier})` : '';
                              return (
                                <option key={opt.id || oIdx} value={optVal}>
                                  {optLabel}{priceMod}
                                </option>
                              );
                            })
                          )}
                        </select>
                        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                          <FiChevronDown className="w-4 h-4" />
                        </div>
                      </div>
                    )}

                    {/* CONTROL TYPE 2: TEXT INPUT */}
                    {field.type === 'text' && (
                      <input
                        type="text"
                        value={currentValue}
                        onChange={(e) => onValueChange(fieldId, e.target.value, field)}
                        placeholder={field.placeholder || 'Enter text...'}
                        className="w-full min-h-[46px] bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-[14px] font-semibold text-slate-800 focus:outline-none focus:border-[#025afc] focus:ring-2 focus:ring-[#025afc]/10 shadow-2xs transition-colors"
                      />
                    )}

                    {/* CONTROL TYPE 3: NUMBER INPUT */}
                    {field.type === 'number' && (
                      <input
                        type="number"
                        value={currentValue}
                        onChange={(e) => onValueChange(fieldId, e.target.value, field)}
                        placeholder={field.placeholder || '1'}
                        className="w-full min-h-[46px] bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-[14px] font-semibold text-slate-800 focus:outline-none focus:border-[#025afc] focus:ring-2 focus:ring-[#025afc]/10 shadow-2xs transition-colors"
                      />
                    )}

                    {/* CONTROL TYPE 4: RADIO / SINGLE CHOICE */}
                    {field.type === 'radio' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
                        {(field.options || []).map((opt, oIdx) => {
                          const optVal = opt.value || opt.label;
                          const optLabel = opt.label || opt.value;
                          const isSelected = currentValue === optVal;
                          return (
                            <button
                              key={opt.id || oIdx}
                              type="button"
                              onClick={() => onValueChange(fieldId, optVal, field)}
                              className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border-2 font-semibold text-[13.5px] transition-all cursor-pointer flex items-center justify-between gap-2 ${isSelected
                                ? 'bg-[#eff6ff] border-[#025afc] text-[#025afc] shadow-2xs'
                                : 'bg-white border-slate-200 text-slate-800 hover:border-blue-300'
                                }`}
                            >
                              <span className="text-left">{optLabel}</span>
                              {opt.priceModifier > 0 && (
                                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md shrink-0">
                                  +₹{opt.priceModifier}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* CONTROL TYPE 5: CHECKBOX / MULTIPLE CHOICE */}
                    {field.type === 'checkbox' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
                        {(field.options || []).map((opt, oIdx) => {
                          const optVal = opt.value || opt.label;
                          const optLabel = opt.label || opt.value;
                          const selectedList = Array.isArray(currentValue) ? currentValue : [];
                          const isChecked = selectedList.includes(optVal);

                          return (
                            <button
                              key={opt.id || oIdx}
                              type="button"
                              onClick={() => {
                                const nextList = isChecked
                                  ? selectedList.filter(item => item !== optVal)
                                  : [...selectedList, optVal];
                                onValueChange(fieldId, nextList, field);
                              }}
                              className={`min-h-[46px] px-3.5 py-2.5 rounded-xl border-2 font-semibold text-[13.5px] transition-all cursor-pointer flex items-center justify-between gap-2 ${isChecked
                                ? 'bg-[#eff6ff] border-[#025afc] text-[#025afc] shadow-2xs'
                                : 'bg-white border-slate-200 text-slate-800 hover:border-blue-300'
                                }`}
                            >
                              <div className="flex items-center gap-2 text-left">
                                <div className={`w-4 h-4 rounded flex items-center justify-center border shrink-0 ${isChecked ? 'bg-[#025afc] border-[#025afc] text-white' : 'border-slate-300 bg-white'
                                  }`}>
                                  {isChecked && <FiCheck className="w-3 h-3 text-white" />}
                                </div>
                                <span>{optLabel}</span>
                              </div>
                              {opt.priceModifier > 0 && (
                                <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md shrink-0">
                                  +₹{opt.priceModifier}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* CONTROL TYPE 6: ORIENTATION */}
                    {field.type === 'orientation' && (
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-0.5">
                        {(field.options || []).map((opt, oIdx) => {
                          const optVal = opt.value || opt.label;
                          const optLabel = opt.label || opt.value;
                          const isSelected = currentValue === optVal;
                          const isPortrait = optVal.toLowerCase().includes('portrait') || optLabel.toLowerCase().includes('portrait');

                          return (
                            <button
                              key={opt.id || oIdx}
                              type="button"
                              onClick={() => onValueChange(fieldId, optVal, field)}
                              className={`group relative flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border-2 transition-all cursor-pointer font-bold text-[13px] ${isSelected
                                ? 'bg-[#eff6ff] border-[#025afc] text-[#025afc] shadow-xs'
                                : 'bg-white border-slate-200 text-slate-800 hover:border-blue-300'
                                }`}
                            >
                              <div className={`w-10 h-7 rounded-lg border-2 flex items-center justify-center ${isSelected ? 'border-[#025afc] bg-blue-100' : 'border-slate-300 bg-slate-50'
                                }`}>
                                {isPortrait ? (
                                  <AlignCenter className={`w-4 h-4 ${isSelected ? 'text-[#025afc]' : 'text-slate-600'}`} />
                                ) : (
                                  <AlignJustify className={`w-4 h-4 ${isSelected ? 'text-[#025afc]' : 'text-slate-600'}`} />
                                )}
                              </div>
                              <span className="text-center mt-0.5">{optLabel}</span>
                              {opt.priceModifier > 0 && (
                                <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 rounded-md">
                                  +₹{opt.priceModifier}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* CONTROL TYPE 7: STATIC INFO BLOCK (For Tech Specs) */}
                    {field.type === 'info' && (
                      <div className="w-full min-h-[46px] flex items-center bg-[#f8fafc] border border-[#e2e8f0] rounded-xl px-3.5 py-2.5 text-[14px] font-semibold text-slate-800 shadow-2xs">
                        {currentValue}
                      </div>
                    )}

                    {/* Help Text / Subtitle under control */}
                    {field.helpText && (
                      <p className="text-[12px] text-slate-500 font-medium pt-0.5">
                        {field.helpText}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
