
import React from 'react';
import { Pokemon } from '../types';

interface DatabasePreviewProps {
  data: Pokemon[];
  highlightedCols?: string[];
  title?: string;
  isCompact?: boolean;
}

const DatabasePreview: React.FC<DatabasePreviewProps> = ({ data, highlightedCols, title, isCompact }) => {
  const columns = data.length > 0 ? Object.keys(data[0]) : ['id', 'name', 'type', 'hp', 'attack', 'defense'];

  return (
    <div className="space-y-2">
      {title && (
        <div className="flex items-center justify-between px-1">
          <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{title}</h4>
        </div>
      )}
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-all">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-100 text-left">
            <thead className="bg-gray-50/50">
              <tr>
                {columns.map((col) => {
                  const isHighlighted = highlightedCols?.includes(col) || highlightedCols?.includes('*');
                  return (
                    <th
                      key={col}
                      className={`px-3 py-2 text-[10px] font-bold uppercase tracking-wider transition-colors
                        ${isHighlighted ? 'bg-blue-50 text-blue-700' : 'text-gray-500'}`}
                    >
                      {col}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.map((row: any, i) => (
                <tr key={i} className="hover:bg-gray-50/50 transition-colors">
                  {columns.map((col) => {
                    const isHighlighted = highlightedCols?.includes(col) || highlightedCols?.includes('*');
                    const val = row[col];
                    return (
                      <td key={col} className={`px-3 py-2 text-xs font-medium whitespace-nowrap
                        ${isHighlighted ? 'text-blue-900 bg-blue-50/20' : 'text-gray-600'}`}>
                        {col === 'type' ? (
                          <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold uppercase
                            ${val === 'Fire' ? 'bg-red-100 text-red-700' : 
                              val === 'Water' ? 'bg-blue-100 text-blue-700' :
                              val === 'Grass' ? 'bg-green-100 text-green-700' :
                              val === 'Electric' ? 'bg-yellow-100 text-yellow-700' :
                              'bg-gray-100 text-gray-700'}`}>
                            {val}
                          </span>
                        ) : val}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {data.length === 0 && (
                <tr>
                  <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-400 italic text-xs">
                    No results found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DatabasePreview;
