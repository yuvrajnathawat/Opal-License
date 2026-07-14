
"use client";

import { useState, useMemo, useTransition } from "react";
import type { ClientUser, License, Product, Customer } from "@/lib/types";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Card, CardHeader, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  KeyRound,
  User,
  Mail,
  InfinityIcon,
  Trash2,
  Plus,
  RotateCcw,
  Search,
  Package,
} from "lucide-react";
import { format } from "date-fns";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { updateClientLicense } from "@/lib/actions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { Label } from "../ui/label";

interface EnrichedLicense extends License {
  productName: string;
  productImageUrl: string;
  isOwner: boolean;
}

function ManageLicenseDialog({
  license,
  product,
  isOpen,
  onClose,
}: {
  license: EnrichedLicense;
  product: Product | undefined;
  isOpen: boolean;
  onClose: () => void;
}) {
  const { toast } = useToast();
  const [isPending, startTransition] = useTransition();
  const [ips, setIps] = useState([...license.allowedIps]);
  const [hwids, setHwids] = useState([...license.allowedHwids]);
  const [newIp, setNewIp] = useState("");
  const [newHwid, setNewHwid] = useState("");

  const handleIpAdd = () => {
    if (!newIp.match(/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/)) {
      toast({
        variant: "destructive",
        title: "Invalid IP",
        description: "Please enter a valid IP address.",
      });
      return;
    }
    if (license.maxIps > 0 && ips.length >= license.maxIps) {
      toast({
        variant: "destructive",
        title: "Limit Reached",
        description: "You have reached the maximum number of IPs for this license.",
      });
      return;
    }
    if (!ips.includes(newIp)) {
      setIps([...ips, newIp]);
    }
    setNewIp("");
  };
  
  const handleHwidAdd = () => {
    if (!newHwid) return;
     if (product?.hwidProtection && license.maxHwids > 0 && hwids.length >= license.maxHwids) {
      toast({
        variant: "destructive",
        title: "Limit Reached",
        description: "You have reached the maximum number of HWIDs for this license.",
      });
      return;
    }
    if (!hwids.includes(newHwid)) {
      setHwids([...hwids, newHwid]);
    }
    setNewHwid("");
  }
  
  const handleReset = () => {
    setIps([]);
    setHwids([]);
    toast({ title: "Reset", description: "IPs and HWIDs have been cleared. Click 'Save Changes' to confirm."})
  }

  const handleSave = () => {
    startTransition(async () => {
      const result = await updateClientLicense(license.key, ips, hwids);
      if (result.success) {
        toast({ title: "Success", description: "License updated successfully." });
        onClose();
      } else {
        toast({
          variant: "destructive",
          title: "Error",
          description: result.message || "Failed to update license.",
        });
      }
    });
  };
  
   const InfoRow = ({ label, value }: { label: string, value: string | React.ReactNode }) => (
    <div className="flex justify-between items-center text-sm py-2">
      <span className="text-neutral-400">{label}</span>
      <span className="font-mono text-white text-right">{value}</span>
    </div>
  );

  const ipProtectionDisabled = license.maxIps === -2;
  const hwidProtectionDisabled = !product?.hwidProtection;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl bg-zinc-950/95 text-white border-zinc-800 backdrop-blur-xl p-8 sm:rounded-2xl shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold tracking-tight">Manage License: {license.productName}</DialogTitle>
          <p className="text-sm text-[var(--accent-color)] font-mono pt-1 opacity-90">
            {license.key}
          </p>
        </DialogHeader>

        <hr className="border-zinc-800/60 my-4" />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="space-y-4">
             <InfoRow label="Issued" value={format(new Date(license.createdAt), "MMMM do, yyyy")} />
             <InfoRow label="Expires" value={license.expiresAt ? format(new Date(license.expiresAt), "MMMM do, yyyy") : "Never"} />
             <InfoRow label="BuiltByBit ID" value={product?.builtByBitResourceId || "N/A"} />
             <InfoRow 
                label="IP Protection" 
                value={ipProtectionDisabled ? "Disabled" : `${ips.length} / ${license.maxIps === -1 ? '∞' : license.maxIps}`} 
             />
             <InfoRow 
                label="HWID Protection" 
                value={hwidProtectionDisabled ? "Disabled" : `${hwids.length} / ${license.maxHwids === -1 ? '∞' : license.maxHwids}`}
             />
          </div>

          <div className="space-y-6">
            {ipProtectionDisabled && hwidProtectionDisabled ? (
                <div className="flex items-center justify-center h-full text-center text-neutral-400 text-sm">
                    Any IP and HWID can access this license.
                </div>
            ) : (
                <>
                    {ipProtectionDisabled ? (
                        <div className="text-zinc-500 text-sm bg-zinc-900/50 p-3 rounded-lg border border-zinc-800">Any IP can access this license.</div>
                    ) : (
                        <div className="space-y-3">
                        <label className="text-sm font-medium text-zinc-300">Allowed IPs</label>
                        <div className="flex gap-2">
                            <Input
                            value={newIp}
                            onChange={(e) => setNewIp(e.target.value.replace(/[^0-9.]/g, ''))}
                            placeholder="Add new IP"
                            className="bg-zinc-900 border-zinc-800 focus:ring-offset-0 focus:ring-1 focus-visible:ring-[var(--accent-color)]"
                            />
                            <Button onClick={handleIpAdd} size="icon" className="text-zinc-950 bg-gradient-to-r from-[var(--accent-color)] to-[#ffdd44] hover:opacity-90 shadow-lg"><Plus className="h-4 w-4"/></Button>
                        </div>
                        <div className="space-y-2 max-h-24 overflow-y-auto custom-scrollbar pr-1">
                            {ips.map((ip) => (
                            <div key={ip} className="flex items-center justify-between text-sm bg-zinc-900 border border-zinc-800/50 p-2 rounded-md">
                                <span className="font-mono text-zinc-300">{ip}</span>
                                <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500 hover:bg-red-950 hover:text-red-400" onClick={() => setIps(ips.filter(i => i !== ip))}>
                                <Trash2 className="h-4 w-4" />
                                </Button>
                            </div>
                            ))}
                        </div>
                        </div>
                    )}
                    
                    {hwidProtectionDisabled ? (
                         <div className="text-zinc-500 text-sm bg-zinc-900/50 p-3 rounded-lg border border-zinc-800">Any HWID can access this license.</div>
                    ) : (
                        <div className="space-y-3">
                            <label className="text-sm font-medium text-zinc-300">Allowed HWIDs</label>
                            <div className="flex gap-2">
                                <Input 
                                value={newHwid} 
                                onChange={(e) => setNewHwid(e.target.value)} 
                                placeholder="Add new HWID" 
                                className="bg-zinc-900 border-zinc-800 focus:ring-offset-0 focus:ring-1 focus-visible:ring-[var(--accent-color)]"
                                />
                                <Button onClick={handleHwidAdd} size="icon" className="text-zinc-950 bg-gradient-to-r from-[var(--accent-color)] to-[#ffdd44] hover:opacity-90 shadow-lg"><Plus className="h-4 w-4"/></Button>
                            </div>
                            <div className="space-y-2 max-h-24 overflow-y-auto custom-scrollbar pr-1">
                                {hwids.map((hwid) => (
                                <div key={hwid} className="flex items-center justify-between text-sm bg-zinc-900 border border-zinc-800/50 p-2 rounded-md">
                                    <span className="font-mono truncate text-zinc-300">{hwid}</span>
                                    <Button variant="ghost" size="icon" className="h-6 w-6 text-red-500 hover:bg-red-950 hover:text-red-400" onClick={() => setHwids(hwids.filter(h => h !== hwid))}>
                                    <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}
          </div>
        </div>
        
        <div className="flex justify-between items-center mt-6 pt-4 border-t border-zinc-800/60">
            {(!ipProtectionDisabled || !hwidProtectionDisabled) ? (
                <Button variant="outline" className="bg-transparent border-red-900/50 text-red-500 hover:bg-red-950/30 hover:text-red-400" onClick={handleReset}><RotateCcw className="mr-2 h-4 w-4"/> Reset Data</Button>
            ) : ( <div></div> )}
            <div className="flex gap-3">
                <Button onClick={onClose} variant="ghost" className="text-zinc-400 hover:bg-zinc-800 hover:text-white">Cancel</Button>
                <Button onClick={handleSave} disabled={isPending} className="text-zinc-950 font-bold bg-gradient-to-r from-[var(--accent-color)] to-[#ffdd44] hover:opacity-90 shadow-[0_0_15px_rgba(255,204,0,0.15)] transition-shadow">
                    {isPending ? 'Saving...' : 'Save Changes'}
                </Button>
            </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface LicenseManagementClientProps {
  licenses: EnrichedLicense[];
  products: Product[];
  user: ClientUser;
  userProfile?: Customer;
  ipUsage: { used: number; total: number };
}

type FilterType = "productName" | "key" | "expiresAt" | "createdAt" | "builtByBitResourceId";


export function LicenseManagementClient({
  licenses,
  products,
  user,
  userProfile,
  ipUsage,
}: LicenseManagementClientProps) {
  const [filter, setFilter] = useState({ term: "", type: "productName" as FilterType });
  const [selectedLicense, setSelectedLicense] = useState<EnrichedLicense | null>(null);

  const filteredLicenses = useMemo(() => {
    if (!filter.term) return licenses;
    const term = filter.term.toLowerCase();
    
    return licenses.filter((l) => {
        const product = getProductById(l.productId);
        switch(filter.type) {
            case "productName":
                return l.productName.toLowerCase().includes(term);
            case "key":
                return l.key.toLowerCase().includes(term);
            case "expiresAt":
                const expiry = l.expiresAt ? format(new Date(l.expiresAt), "PPP").toLowerCase() : "never";
                return expiry.includes(term);
            case "createdAt":
                const created = format(new Date(l.createdAt), "PPP").toLowerCase();
                return created.includes(term);
            case "builtByBitResourceId":
                return product?.builtByBitResourceId?.toLowerCase().includes(term) ?? false;
            default:
                return true;
        }
    });
  }, [licenses, filter]);
  
  const getProductById = (id: string) => products.find(p => p.id === id);


  return (
    <div className="w-full max-w-7xl mx-auto p-4 md:p-8 text-white">
       <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12 items-start">
        <div className="md:col-span-2 p-8 md:p-12 rounded-2xl flex flex-col md:flex-row items-center gap-8 bg-zinc-900/50 border border-zinc-800 shadow-2xl relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-br from-[var(--accent-color)]/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
            <Avatar className="h-28 w-28 border-4 border-zinc-800 ring-2 ring-[var(--accent-color)]/50 shadow-xl">
                <AvatarImage src={user.avatar} alt={user.username} />
                <AvatarFallback className="bg-zinc-800 text-white text-5xl">{user.username.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="space-y-4 text-center md:text-left z-10">
                <h1 className="text-4xl font-bold tracking-tight text-white">{user.username}</h1>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-zinc-800/80 border border-zinc-700 text-sm text-zinc-300 font-mono shadow-sm">
                        <User className="h-3.5 w-3.5 text-[var(--accent-color)]"/>
                        {user.id}
                    </span>
                    {user.email && (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-zinc-800/80 border border-zinc-700 text-sm text-zinc-300 shadow-sm">
                            <Mail className="h-3.5 w-3.5 text-[var(--accent-color)]"/>
                            {user.email}
                        </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-zinc-800/80 border border-zinc-700 text-sm text-zinc-300 font-mono shadow-sm">
                        <Image src="https://i.ibb.co/k6g8z6LT/images-1-removebg-preview.png" alt="BuiltByBit" width={14} height={14} className="opacity-80 grayscale group-hover:grayscale-0 transition-all"/>
                        {userProfile?.builtByBitId || 'Unlinked'}
                    </span>
                </div>
            </div>
        </div>

        <div className="space-y-6">
          <Card className="p-5 rounded-2xl bg-zinc-900/50 border border-zinc-800 shadow-xl backdrop-blur-sm relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent-color)]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-0">
              <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">
                Total Licenses
              </h3>
              <KeyRound className="h-5 w-5 text-[var(--accent-color)]" />
            </CardHeader>
            <CardContent className="p-0 pt-2">
              <div className="text-3xl font-black text-white">{licenses.length}</div>
            </CardContent>
          </Card>
          <Card className="p-5 rounded-2xl bg-zinc-900/50 border border-zinc-800 shadow-xl backdrop-blur-sm relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-[var(--accent-color)]/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
            <CardHeader className="flex flex-row items-center justify-between pb-2 p-0">
              <h3 className="text-sm font-semibold text-zinc-400 uppercase tracking-wider">IP Usage</h3>
              <User className="h-5 w-5 text-[var(--accent-color)]" />
            </CardHeader>
            <CardContent className="p-0 pt-2">
              <div className="text-3xl font-black text-white">
                {ipUsage.used} <span className="text-zinc-600 text-2xl">/</span>{" "}
                {ipUsage.total === Infinity ? (
                  <InfinityIcon className="inline h-6 w-6 text-zinc-500" />
                ) : (
                  <span className="text-zinc-300">{ipUsage.total}</span>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
      
      <div className="mb-6 space-y-2">
        <Label>Search & Filter Licenses</Label>
        <div className="flex items-center gap-2">
             <Select value={filter.type} onValueChange={(value) => setFilter({ ...filter, type: value as FilterType })}>
                <SelectTrigger className="w-[180px] bg-neutral-800 border-neutral-700">
                    <SelectValue placeholder="Filter by" />
                </SelectTrigger>
                <SelectContent className="bg-neutral-800 text-white border-neutral-700">
                    <SelectItem value="productName">Product Name</SelectItem>
                    <SelectItem value="key">License Key</SelectItem>
                    <SelectItem value="expiresAt">Expiry Date</SelectItem>
                    <SelectItem value="createdAt">Issue Date</SelectItem>
                    <SelectItem value="builtByBitResourceId">BuiltByBit ID</SelectItem>
                </SelectContent>
            </Select>
            <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-neutral-500" />
                <Input 
                  placeholder="Search your licenses..." 
                  value={filter.term} 
                  onChange={(e) => setFilter({...filter, term: e.target.value})} 
                  className="bg-neutral-800 border-neutral-700 pl-10"
                />
            </div>
        </div>
      </div>

        {filteredLicenses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredLicenses.map((license) => {
              const isExpired = license.status !== 'active' || (license.expiresAt && new Date(license.expiresAt) < new Date());
              return (
                 <Card
                  key={license.key}
                  className="bg-zinc-900 border border-zinc-800 flex flex-col rounded-xl overflow-hidden shadow-lg group hover:-translate-y-1 hover:shadow-2xl hover:border-[var(--accent-color)]/50 transition-all duration-300"
                >
                  <div className="relative w-full aspect-[16/9] border-b border-zinc-800">
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors z-10"></div>
                    <Image
                      src={license.productImageUrl}
                      alt={license.productName}
                      fill
                      className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <CardContent className="p-5 flex-1 flex flex-col bg-gradient-to-b from-zinc-900 to-zinc-950 relative z-20">
                    <h3 className="text-xl font-bold text-white tracking-tight">{license.productName}</h3>
                    <p className="font-mono text-xs text-zinc-500 pt-1 flex items-center gap-2">
                        <KeyRound className="h-3 w-3"/>
                        {license.key}
                    </p>
                    
                    <div className="flex-1 my-5 space-y-3 text-sm">
                      <div className="flex justify-between items-center p-2 rounded-lg bg-zinc-800/50 border border-zinc-800/50">
                        <span className="text-zinc-400 font-medium">Expires</span>
                        <span className="text-zinc-200">{license.expiresAt ? format(new Date(license.expiresAt), "PPP") : "Never"}</span>
                      </div>
                      <div className="flex justify-between items-center px-2">
                        <span className="text-zinc-400">IPs Used</span>
                        <span className="font-mono text-zinc-300">{license.maxIps === -2 ? "N/A" : `${license.allowedIps.length}/${license.maxIps === -1 ? '∞' : license.maxIps}`}</span>
                      </div>
                      <div className="flex justify-between items-center px-2">
                        <span className="text-zinc-400">HWIDs</span>
                        <span className="font-mono text-zinc-300">
                          {getProductById(license.productId)?.hwidProtection
                            ? `${license.allowedHwids.length}/${license.maxHwids === -1 ? '∞' : license.maxHwids}`
                            : "N/A"
                          }
                        </span>
                      </div>
                    </div>

                    <div className="pt-3 mt-auto">
                       {isExpired ? (
                        <Button
                          disabled
                          className="w-full bg-red-950/30 text-red-500 border border-red-900/50 cursor-not-allowed uppercase tracking-widest text-xs font-bold"
                        >
                          EXPIRED
                        </Button>
                      ) : (
                        <Button
                          onClick={() => setSelectedLicense(license)}
                          className="w-full text-zinc-950 font-bold tracking-wide hover:opacity-90 shadow-[0_0_15px_rgba(255,204,0,0.15)] group-hover:shadow-[0_0_20px_var(--accent-color)] transition-shadow duration-300 bg-gradient-to-r from-[var(--accent-color)] to-[#ffdd44]"
                        >
                          Manage License
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        ) : (
            <div className="text-center py-16 bg-white/5 rounded-lg">
                <Package className="mx-auto h-12 w-12 text-neutral-500" />
                <h3 className="mt-4 text-lg font-semibold">No Licenses Found</h3>
                <p className="mt-2 text-neutral-400">You do not have any licenses that match your search.</p>
            </div>
        )}

      {selectedLicense && (
        <ManageLicenseDialog
          license={selectedLicense}
          product={getProductById(selectedLicense.productId)}
          isOpen={!!selectedLicense}
          onClose={() => setSelectedLicense(null)}
        />
      )}
    </div>
  );
}
