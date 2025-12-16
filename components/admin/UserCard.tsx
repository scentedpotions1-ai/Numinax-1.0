'use client'

import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { MoreVertical } from 'lucide-react'
import { useState } from 'react'

interface UserCardProps {
  readonly user: {
    readonly id: string
    readonly name: string
    readonly email?: string
    readonly subscription_tier?: string
    readonly created_at?: string
    readonly is_locked?: boolean
    readonly roles?: string[]
    readonly avatar_url?: string | null
  }
  readonly onActionClick?: (userId: string, action: string) => void
  readonly actions?: Array<{
    readonly label: string
    readonly value: string
    readonly variant?: 'default' | 'destructive'
  }>
}

export function UserCard({ user, onActionClick, actions }: UserCardProps) {
  const [showActions, setShowActions] = useState(false)

  return (
    <Card className="p-4 hover:bg-accent/50 transition-colors">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4 flex-1">
          <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center overflow-hidden">
            {user.avatar_url ? (
              <img src={user.avatar_url} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <span className="font-semibold text-lg">
                {user.name?.charAt(0) || '?'}
              </span>
            )}
          </div>
          
          <div className="flex-1">
            <div className="font-medium">{user.name}</div>
            {user.email && (
              <div className="text-sm text-muted-foreground">{user.email}</div>
            )}
            {user.created_at && (
              <div className="text-xs text-muted-foreground mt-1">
                Joined {new Date(user.created_at).toLocaleDateString()}
              </div>
            )}
            {user.roles && user.roles.length > 0 && (
              <div className="flex items-center gap-2 mt-2">
                {user.roles.map((role) => (
                  <Badge key={role} variant="outline" className="text-xs">
                    {role}
                  </Badge>
                ))}
              </div>
            )}
          </div>
          
          {user.subscription_tier && (() => {
            let variant: 'default' | 'secondary' | 'outline' = 'outline'
            if (user.subscription_tier === 'lifetime' || user.subscription_tier === 'expert') {
              variant = 'default'
            } else if (user.subscription_tier === 'pro') {
              variant = 'secondary'
            }
            
            return (
              <Badge variant={variant}>
                {user.subscription_tier.toUpperCase()}
              </Badge>
            )
          })()}
          
          {user.is_locked && (
            <Badge variant="destructive">Locked</Badge>
          )}
        </div>
        
        {actions && actions.length > 0 && (
          <div className="relative ml-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowActions(!showActions)}
            >
              <MoreVertical className="h-4 w-4" />
            </Button>
            
            {showActions && (
              <div className="absolute right-0 mt-2 w-48 bg-card border rounded-lg shadow-lg z-10">
                <div className="p-1">
                  {actions.map((action, index) => (
                    <Button
                      key={`${action.value}-${index}`}
                      variant={action.variant === 'destructive' ? 'destructive' : 'ghost'}
                      size="sm"
                      className="w-full justify-start text-sm"
                      onClick={() => {
                        onActionClick?.(user.id, action.value)
                        setShowActions(false)
                      }}
                    >
                      {action.label}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Card>
  )
}
