'use client'

import { TextLink } from "@/components/ui/text-link"

import { usePathname } from 'next/navigation'

export default function RestrictedPleaseLogin() {
    const pathname = usePathname()

    return <div className="container mx-auto py-2">
        Jums nav piekļuves pie šīs lapas. <br />
        <TextLink href={`/login?redirect=${encodeURIComponent(pathname)}`}>Pieslēgties</TextLink>
    </div>
}
