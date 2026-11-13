import assert from 'node:assert/strict';
import test from 'node:test';
import {
  filterAgentDossierDocuments,
  sanitizeAgentDossierProfileData,
} from './agent-dossier.js';

test('Agent dossier profile data excludes street addresses and identity numbers', () => {
  const sanitized = sanitizeAgentDossierProfileData({
    personal: {
      full_name: 'Candidate',
      national_id: 'CNIC-PRIVATE',
      national_id_issue_date: '2020-01-01',
    },
    passport: { number: 'PASSPORT-PRIVATE' },
    contact: {
      current_address: '12 Exact Street, Apartment 4',
      address_line_1: '12 Exact Street',
      address1: '12 Exact Street',
      addressLine2: 'Apartment 4',
      current_city: 'Lahore',
      current_province: 'Punjab',
      current_country: 'Pakistan',
      address: {
        street_address: '12 Exact Street',
        address_line_1: 'Apartment 4',
        city: 'Lahore',
        region: 'Punjab',
        country: 'Pakistan',
      },
      location: {
        address: {
          line1: '12 Exact Street',
          city: 'Lahore',
          region: 'Punjab',
          country: 'Pakistan',
        },
      },
      household: {
        streetNumber: '12',
        apartment: '4',
        cnicNumber: 'CNIC-NESTED',
        passportNumber: 'PASSPORT-NESTED',
      },
    },
  });

  const serialized = JSON.stringify(sanitized);
  assert.equal(serialized.includes('Exact Street'), false);
  assert.equal(serialized.includes('Apartment 4'), false);
  assert.equal(serialized.includes('CNIC-PRIVATE'), false);
  assert.equal(serialized.includes('PASSPORT-PRIVATE'), false);
  assert.equal(serialized.includes('CNIC-NESTED'), false);
  assert.equal(serialized.includes('PASSPORT-NESTED'), false);
  assert.equal(serialized.includes('national_id'), false);
  assert.equal(serialized.includes('address_line_1'), false);
  assert.equal(serialized.includes('address1'), false);
  assert.equal(serialized.includes('line1'), false);
  assert.equal(serialized.includes('streetNumber'), false);
  assert.equal(serialized.includes('"apartment"'), false);

  const contact = sanitized.contact as Record<string, unknown>;
  assert.equal(contact.current_city, 'Lahore');
  assert.equal(contact.current_province, 'Punjab');
  assert.equal(contact.current_country, 'Pakistan');
  assert.deepEqual(contact.address, {
    city: 'Lahore',
    region: 'Punjab',
    country: 'Pakistan',
  });
  assert.deepEqual(
    (contact.location as Record<string, unknown>).address,
    { city: 'Lahore', region: 'Punjab', country: 'Pakistan' },
  );
});

test('Agent dossier excludes national ID and passport documents', () => {
  const documents = filterAgentDossierDocuments([
    { document_type: 'cv', file_name: 'candidate-cv.pdf' },
    { document_type: 'national_id_front', file_name: 'cnic-front.jpg' },
    { document_type: 'national_id_back', file_name: 'cnic-back.jpg' },
    { document_type: 'passport', file_name: 'passport.pdf' },
  ]);

  assert.deepEqual(documents, [
    { document_type: 'cv', file_name: 'candidate-cv.pdf' },
  ]);
});
