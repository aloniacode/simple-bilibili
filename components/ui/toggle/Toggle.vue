<script setup lang="ts">
import { cn } from '@/lib/utils'
import { Toggle as TogglePrimitive } from 'radix-vue'
import { cva, type VariantProps } from 'class-variance-authority'

const toggleVariants = cva(
  'inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors hover:bg-muted hover:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground',
  {
    variants: {
      variant: {
        default: 'bg-transparent',
        outline: 'border border-input bg-transparent hover:bg-accent hover:text-accent-foreground',
      },
      size: {
        default: 'h-10 px-3',
        sm: 'h-9 px-2.5',
        lg: 'h-11 px-5',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

interface Props {
  variant?: VariantProps<typeof toggleVariants>['variant']
  size?: VariantProps<typeof toggleVariants>['size']
  class?: string
  pressed?: boolean
  disabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  variant: 'default',
  size: 'default',
  pressed: false,
  disabled: false,
})

const emit = defineEmits<{
  'update:pressed': [value: boolean]
}>()
</script>

<template>
  <TogglePrimitive
    :class="cn(toggleVariants({ variant: props.variant, size: props.size }), props.class)"
    :pressed="props.pressed"
    :disabled="props.disabled"
    @update:pressed="emit('update:pressed', $event)"
  >
    <slot />
  </TogglePrimitive>
</template>
