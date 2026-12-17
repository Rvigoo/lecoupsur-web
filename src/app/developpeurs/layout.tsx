import Link from 'next/link';
import { ArrowUpRight,Braces } from 'lucide-react';
import './developpeurs.css';

export default function DeveloperLayout({children}:{children:React.ReactNode}){
  return <div className="dx">
    <nav className="dx-top" aria-label="Espace développeurs">
      <Link href="/developpeurs"><Braces size={18}/><span>API v1</span></Link>
      <Link href="/developpeurs/n8n">n8n</Link>
      <Link href="/developpeurs/mcp">MCP</Link>
      <a href="/openapi.json">OpenAPI <ArrowUpRight size={13}/></a>
    </nav>
    {children}
  </div>;
}
