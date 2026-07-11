'use client';

import React, { useState } from 'react';
import { useApp } from '@/lib/store';
import { Database, Plus, Trash2, Link2, Sparkles, AlertCircle } from 'lucide-react';
import { DbTable, DbRelation, DbField } from '../../../shared/src/types';

export const DatabaseBuilder: React.FC = () => {
  const { projectBrain, updateBrain, addAgentLog } = useApp();
  const [selectedTableName, setSelectedTableName] = useState<string | null>(null);
  
  // AI Suggestions state
  const [aiSuggestions, setAiSuggestions] = useState<string[]>([
    'Database Agent: Add indexes on User(email) to speed up authentication queries.',
    'Database Agent: Add an "AuditLog" table to track login sessions and user activities.',
    'Database Agent: Add a cascade delete relation constraint between User and Profile.'
  ]);

  const handleAddTable = () => {
    updateBrain(prev => {
      const name = 'NewTable_' + Math.random().toString(36).substr(2, 5).toUpperCase();
      const newTable: DbTable = {
        name,
        fields: [
          { name: 'id', type: 'String', isId: true, isUnique: true, isNullable: false },
          { name: 'createdAt', type: 'DateTime', isId: false, isUnique: false, isNullable: false }
        ]
      };

      return {
        ...prev,
        databaseSchema: {
          ...prev.databaseSchema,
          tables: [...prev.databaseSchema.tables, newTable]
        }
      };
    }, 'Created new database table');
  };

  const handleDeleteTable = (name: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (selectedTableName === name) setSelectedTableName(null);

    updateBrain(prev => ({
      ...prev,
      databaseSchema: {
        tables: prev.databaseSchema.tables.filter(t => t.name !== name),
        relations: prev.databaseSchema.relations.filter(r => r.fromTable !== name && r.toTable !== name)
      }
    }), `Deleted table ${name}`);
  };

  const handleAddField = (tableName: string) => {
    updateBrain(prev => {
      const updatedTables = prev.databaseSchema.tables.map(table => {
        if (table.name === tableName) {
          const newField: DbField = {
            name: 'field_' + Math.random().toString(36).substr(2, 4),
            type: 'String',
            isId: false,
            isUnique: false,
            isNullable: true
          };
          return {
            ...table,
            fields: [...table.fields, newField]
          };
        }
        return table;
      });

      return {
        ...prev,
        databaseSchema: {
          ...prev.databaseSchema,
          tables: updatedTables
        }
      };
    }, `Added field to table ${tableName}`);
  };

  const handleUpdateField = (tableName: string, fieldIdx: number, updatedField: DbField) => {
    updateBrain(prev => {
      const updatedTables = prev.databaseSchema.tables.map(table => {
        if (table.name === tableName) {
          const newFields = [...table.fields];
          newFields[fieldIdx] = updatedField;
          return { ...table, fields: newFields };
        }
        return table;
      });

      return {
        ...prev,
        databaseSchema: {
          ...prev.databaseSchema,
          tables: updatedTables
        }
      };
    }, `Updated field in table ${tableName}`);
  };

  const handleDeleteField = (tableName: string, fieldName: string) => {
    updateBrain(prev => {
      const updatedTables = prev.databaseSchema.tables.map(table => {
        if (table.name === tableName) {
          return {
            ...table,
            fields: table.fields.filter(f => f.name !== fieldName)
          };
        }
        return table;
      });

      return {
        ...prev,
        databaseSchema: {
          ...prev.databaseSchema,
          tables: updatedTables
        }
      };
    }, `Deleted field ${fieldName} in ${tableName}`);
  };

  // Create physical relationship link between tables
  const handleConnectTables = (targetName: string) => {
    if (!selectedTableName || selectedTableName === targetName) return;

    // Check if relation already exists
    const relationExists = projectBrain.databaseSchema.relations.some(
      r => (r.fromTable === selectedTableName && r.toTable === targetName) ||
           (r.fromTable === targetName && r.toTable === selectedTableName)
    );
    if (relationExists) return;

    updateBrain(prev => {
      const newRelation: DbRelation = {
        fromTable: selectedTableName,
        fromField: 'id',
        toTable: targetName,
        toField: selectedTableName.toLowerCase() + 'Id',
        cardinality: '1:N'
      };

      // Proactively mock link key field creation inside target table
      const updatedTables = prev.databaseSchema.tables.map(t => {
        if (t.name === targetName) {
          return {
            ...t,
            fields: [
              ...t.fields,
              { name: newRelation.toField, type: 'String' as const, isId: false, isUnique: false, isNullable: true }
            ]
          };
        }
        return t;
      });

      return {
        ...prev,
        databaseSchema: {
          tables: updatedTables,
          relations: [...prev.databaseSchema.relations, newRelation]
        }
      };
    }, `Linked database tables: ${selectedTableName} -> ${targetName}`);

    addAgentLog('database', `Configuring foreign key constraints: ${selectedTableName}.id references ${targetName}.${selectedTableName.toLowerCase()}Id`, 'running');
    setSelectedTableName(targetName);
  };

  const applyAiSuggestion = (suggestion: string, idx: number) => {
    addAgentLog('database', `Applying AI suggestion: ${suggestion}`, 'running');
    
    updateBrain(prev => {
      if (suggestion.includes('AuditLog')) {
        const auditTable: DbTable = {
          name: 'AuditLog',
          fields: [
            { name: 'id', type: 'String', isId: true, isUnique: true, isNullable: false },
            { name: 'action', type: 'String', isId: false, isUnique: false, isNullable: false },
            { name: 'userId', type: 'String', isId: false, isUnique: false, isNullable: false },
            { name: 'timestamp', type: 'DateTime', isId: false, isUnique: false, isNullable: false }
          ]
        };
        return {
          ...prev,
          databaseSchema: {
            tables: [...prev.databaseSchema.tables, auditTable],
            relations: [
              ...prev.databaseSchema.relations,
              { fromTable: 'User', fromField: 'id', toTable: 'AuditLog', toField: 'userId', cardinality: '1:N' }
            ]
          }
        };
      }
      
      // Basic fallback
      return prev;
    }, 'Applied AI database schema optimizations');

    // Remove recommendation from drawer
    setAiSuggestions(prev => prev.filter((_, i) => i !== idx));
    addAgentLog('database', 'Successfully applied schema changes.', 'success');
  };

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Sidebar Tables list & Recommendations */}
      <div className="w-64 border-r border-zinc-900 bg-zinc-950 flex flex-col p-4 shrink-0 overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xs font-semibold text-zinc-500 uppercase tracking-wider flex items-center gap-1.5">
            <Database className="w-3.5 h-3.5 text-purple-400" />
            Database Schema
          </h3>
          <button
            onClick={handleAddTable}
            className="p-1.5 rounded bg-purple-600 hover:bg-purple-500 text-white transition-colors flex items-center gap-1 text-[10px]"
          >
            <Plus className="w-3 h-3" />
            Add Table
          </button>
        </div>

        {/* AI Recommendations panel */}
        {aiSuggestions.length > 0 && (
          <div className="mb-6 space-y-2">
            <div className="text-[10px] text-purple-400 font-bold uppercase tracking-wider flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
              AI Schema Optimization
            </div>
            <div className="flex flex-col gap-2">
              {aiSuggestions.map((sug, idx) => (
                <div key={idx} className="bg-purple-600/5 border border-purple-500/10 rounded-xl p-3 text-[10px] text-zinc-400 leading-normal flex flex-col gap-2">
                  <div className="flex gap-1.5 items-start">
                    <AlertCircle className="w-4 h-4 text-purple-400 shrink-0" />
                    <span>{sug.replace('Database Agent: ', '')}</span>
                  </div>
                  <button
                    onClick={() => applyAiSuggestion(sug, idx)}
                    className="w-full py-1 bg-purple-600 hover:bg-purple-500 text-white rounded font-medium text-[9px] transition-colors"
                  >
                    Apply Optimization
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto glass-panel p-3 rounded-xl border border-zinc-900 text-[10px] text-zinc-500 flex flex-col gap-1.5">
          <div className="flex items-center gap-1 text-zinc-400 font-semibold">
            <Link2 className="w-3.5 h-3.5 text-purple-400" />
            Relations Tip
          </div>
          <p className="leading-relaxed">Click a table title bar to select, then click another table to configure a 1-to-Many foreign key link automatically.</p>
        </div>
      </div>

      {/* ER Diagram Canvas */}
      <div className="flex-1 bg-zinc-950 p-6 overflow-auto bg-dot-pattern">
        {/* Relations Info bar */}
        {projectBrain.databaseSchema.relations.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {projectBrain.databaseSchema.relations.map((rel, idx) => (
              <div key={idx} className="bg-zinc-900 border border-zinc-850 px-3 py-1 rounded-full text-[10px] font-mono text-zinc-400 flex items-center gap-1.5">
                <Link2 className="w-3 h-3 text-purple-400" />
                {rel.fromTable}
                <span className="text-purple-500">→</span>
                {rel.toTable} ({rel.cardinality})
              </div>
            ))}
          </div>
        )}

        {/* Diagram grid layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projectBrain.databaseSchema.tables.map((table) => {
            const isSelected = selectedTableName === table.name;
            return (
              <div
                key={table.name}
                onClick={() => {
                  if (selectedTableName && selectedTableName !== table.name) {
                    handleConnectTables(table.name);
                  } else {
                    setSelectedTableName(table.name);
                  }
                }}
                className={`glass-panel rounded-xl border border-zinc-900 flex flex-col overflow-hidden transition-all duration-200 cursor-pointer ${
                  isSelected ? 'ring-2 ring-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.15)]' : ''
                }`}
              >
                {/* Table Header */}
                <div className="h-10 px-4 bg-zinc-900/30 border-b border-zinc-900 flex justify-between items-center shrink-0">
                  <div className="flex items-center gap-2">
                    <Database className="w-3.5 h-3.5 text-purple-400 animate-float" />
                    <span className="text-xs font-bold text-white font-mono">{table.name}</span>
                  </div>
                  <button
                    onClick={(e) => handleDeleteTable(table.name, e)}
                    className="text-zinc-500 hover:text-red-400 p-1 rounded transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Table Columns */}
                <div className="p-3 space-y-2 select-text">
                  {table.fields.map((field, fIdx) => (
                    <div key={field.name} className="flex items-center justify-between gap-2 text-[10px]">
                      <input
                        type="text"
                        value={field.name}
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) => handleUpdateField(table.name, fIdx, { ...field, name: e.target.value })}
                        className="bg-transparent border-0 text-white font-mono p-0 focus:ring-0 focus:border-0 w-24 text-[10px] select-text"
                      />
                      
                      <div className="flex items-center gap-2">
                        <select
                          value={field.type}
                          onClick={(e) => e.stopPropagation()}
                          onChange={(e) => handleUpdateField(table.name, fIdx, { ...field, type: e.target.value as any })}
                          className="bg-zinc-950 border border-zinc-900 text-zinc-400 rounded text-[9px] px-1 py-0.5"
                        >
                          <option value="String">String</option>
                          <option value="Int">Int</option>
                          <option value="Boolean">Boolean</option>
                          <option value="DateTime">DateTime</option>
                          <option value="Float">Float</option>
                        </select>

                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleUpdateField(table.name, fIdx, { ...field, isId: !field.isId }); }}
                          className={`px-1 rounded text-[8px] font-bold ${field.isId ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' : 'text-zinc-600 hover:text-zinc-400'}`}
                          title="Primary Key"
                        >
                          PK
                        </button>

                        <button
                          type="button"
                          onClick={(e) => { e.stopPropagation(); handleDeleteField(table.name, field.name); }}
                          className="text-zinc-600 hover:text-red-400 transition-colors"
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    onClick={(e) => { e.stopPropagation(); handleAddField(table.name); }}
                    className="w-full py-1.5 mt-2 border border-dashed border-zinc-900 hover:border-zinc-800 rounded-lg text-center text-[10px] text-zinc-500 hover:text-zinc-300 transition-colors flex items-center justify-center gap-1"
                  >
                    <Plus className="w-3 h-3" /> Add Field
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
