import { DOCUMENT, inject, Pipe, PipeTransform } from '@angular/core';

@Pipe({
    name: 'withoutImages'
})
export class WithoutImagesPipe implements PipeTransform {
    private readonly document = inject(DOCUMENT);

    transform(html: string | null | undefined): string {
        if (!html) {
            return '';
        }

        // Template content stays inert while removing remote images.
        const template = this.document.createElement('template');
        template.innerHTML = html;
        for (const image of template.content.querySelectorAll('img')) {
            image.remove();
        }

        return template.innerHTML;
    }
}
