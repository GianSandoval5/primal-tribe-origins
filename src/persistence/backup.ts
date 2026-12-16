import {validateSnapshot,type Snapshot} from './snapshot.ts';
// Portable, data-only export: maps retain key types and order. Import is intentionally
// separate until a complete external-data validator is available.
export const BACKUP_FORMAT='primal-tribe-origins-backup';
export function exportBackup(snapshot:Snapshot):string{
 validateSnapshot(snapshot);
 return JSON.stringify({format:BACKUP_FORMAT,version:1,snapshot},(_key,value:unknown)=>value instanceof Map?{$type:'Map',entries:[...value.entries()]}:value,2);
}
