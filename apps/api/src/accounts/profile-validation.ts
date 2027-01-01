import { BadRequestException } from '@nestjs/common';

export function username(value: unknown): string {
  if (typeof value!=='string' || value.length<3 || value.length>30 || /[^a-z0-9._]/.test(value)) throw new BadRequestException();
  return value;
}

function unicodeText(value: unknown, max: number): string {
  if (typeof value!=='string') throw new BadRequestException();
  let count=0;
  for (const character of value) {
    const point=character.codePointAt(0)!;
    if (point===0 || (point>=0xd800 && point<=0xdfff) || ++count>max) throw new BadRequestException();
  }
  return value;
}

export function displayName(value: unknown): string {
  const name=unicodeText(value,80);
  if (!name.trim()) throw new BadRequestException();
  return name;
}

export interface ProfilePatch { displayName?: string; bio?: string | null }
export function profilePatch(input: unknown): ProfilePatch {
  if (!input || typeof input!=='object' || Array.isArray(input)) throw new BadRequestException();
  const entries=Object.entries(input);
  if (!entries.length || entries.some(([key])=>!['displayName','bio'].includes(key))) throw new BadRequestException();
  const result: ProfilePatch={};
  for (const [key,value] of entries) {
    if (key==='displayName') result.displayName=displayName(value);
    else result.bio=value===null ? null : unicodeText(value,500);
  }
  return result;
}
