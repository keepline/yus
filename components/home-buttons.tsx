'use client'

import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"

export function HomeButtons() {
  const router = useRouter()

  return (
    <div className="flex gap-4 justify-center">
      <Button 
        size="lg" 
        onClick={() => router.push("/register")} 
        className="text-lg px-8"
      >
        立即开始
      </Button>
      <Button 
        size="lg" 
        variant="outline" 
        onClick={() => router.push("/login")} 
        className="text-lg px-8"
      >
        登录
      </Button>
    </div>
  )
}
