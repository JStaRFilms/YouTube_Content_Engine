'use client';

import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { TopicInputSchema, TopicInputValues } from '@/types/wizard';
import { useWizard } from '../WizardProvider';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Trash2 } from 'lucide-react';

import { Label } from '@/components/ui/label';

export function TopicInputStep() {
  const { state, updateData, nextStep } = useWizard();

  const form = useForm<TopicInputValues>({
    resolver: zodResolver(TopicInputSchema),
    defaultValues: {
      niche: state.data.niche || '',
      pastTopics: state.data.pastTopics || '',
      seedIdeas: state.data.seedIdeas || [{ value: '' }, { value: '' }, { value: '' }],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'seedIdeas',
  });

  const onSubmit = (data: TopicInputValues) => {
    updateData(data);
    // In a real app, we might verify or save draft here
    console.log('Step 1 Data:', data);
    nextStep();
  };

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Define Your Topic & Niche</CardTitle>
        <CardDescription>
          Help the AI understand your content focus.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="niche"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Niche / Category</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Productivity for Developers, Vegan Cooking..." {...field} />
                  </FormControl>
                  <FormDescription>
                    The broad category your channel fits into.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="pastTopics"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Past Successful Topics (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="List 3-5 videos that performed well..." 
                      className="resize-none" 
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    Gives the AI context on what works for your audience.
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label className="text-base font-semibold">Seed Ideas (3-5)</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => append({ value: '' })}
                  disabled={fields.length >= 5}
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Idea
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Rough concepts you want to explore. The AI will refine these.
              </p>
              
              {fields.map((field, index) => (
                <FormField
                  key={field.id}
                  control={form.control}
                  name={`seedIdeas.${index}.value`}
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex gap-2">
                        <FormControl>
                          <Input placeholder={`Idea #${index + 1}`} {...field} />
                        </FormControl>
                        {fields.length > 3 && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => remove(index)}
                          >
                            <Trash2 className="w-4 h-4 text-destructive" />
                          </Button>
                        )}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              ))}
               {form.formState.errors.seedIdeas && (
                  <p className="text-sm font-medium text-destructive">
                    {form.formState.errors.seedIdeas.root?.message || "Please provide at least 3 ideas."}
                  </p>
                )}
            </div>

            <Button type="submit" className="w-full">Next: Market Research</Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
