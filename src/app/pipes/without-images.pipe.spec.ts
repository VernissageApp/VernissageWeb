import { TestBed } from '@angular/core/testing';
import { expect, it } from 'vitest';
import { WithoutImagesPipe } from './without-images.pipe';

it('removes inline images while keeping captions and text links', () => {
    TestBed.configureTestingModule({ providers: [WithoutImagesPipe] });
    const pipe = TestBed.inject(WithoutImagesPipe);
    const html = '<figure><a href="/photo"><img src="/photo.jpg"></a><figcaption>Tracks</figcaption></figure>'
        + '<p><IMG src="/other.jpg"><a href="/post">Post</a></p>';

    expect(pipe.transform(html)).toBe('<figure><a href="/photo"></a><figcaption>Tracks</figcaption></figure>'
        + '<p><a href="/post">Post</a></p>');
});
