const { test, expect } = require('@playwright/test');

/**
 * API Test Scenarios for https://api.restful-api.dev/objects
 * 
 * These tests cover:
 * 1. GET - Retrieve all objects
 * 2. GET - Retrieve single object by ID
 * 3. POST - Create a new object
 * 4. PUT - Update an existing object
 * 5. DELETE - Delete an object
 */

const BASE_URL = 'https://api.restful-api.dev/objects';

test.describe('RESTful API Test Scenarios', () => {
    
    /**
     * SCENARIO 1: GET - Retrieve All Objects
     * Purpose: Verify that the API returns a list of all available objects
     * Expected: Status 200, response is an array, contains expected data structure
     */
    test('Scenario 1: GET - Retrieve all objects and validate response structure', async ({ request }) => {
        // Send GET request to retrieve all objects
        const response = await request.get(BASE_URL);
        
        // Verify response status
        expect(response.status()).toBe(200);
        
        // Parse response body
        const objects = await response.json();
        
        // Verify response is an array
        expect(Array.isArray(objects)).toBeTruthy();
        
        // Verify array is not empty
        expect(objects.length).toBeGreaterThan(0);
        
        // Verify first object has required properties
        expect(objects[0]).toHaveProperty('id');
        expect(objects[0]).toHaveProperty('name');
        
        // Verify specific object exists (Google Pixel 6 Pro with id 1)
        const googlePixel = objects.find(obj => obj.id === '1');
        expect(googlePixel).toBeDefined();
        expect(googlePixel.name).toBe('Google Pixel 6 Pro');
        expect(googlePixel.data).toHaveProperty('color');
        expect(googlePixel.data.color).toBe('Cloudy White');
        
        console.log(`✓ Retrieved ${objects.length} objects successfully`);
    });

    /**
     * SCENARIO 2: GET - Retrieve Single Object by ID
     * Purpose: Verify that a specific object can be retrieved using its ID
     * Expected: Status 200, correct object returned with matching ID and data
     */
    test('Scenario 2: GET - Retrieve single object by ID and validate data', async ({ request }) => {
        const objectId = '7';
        
        // Send GET request to retrieve specific object
        const response = await request.get(`${BASE_URL}/${objectId}`);
        
        // Verify response status
        expect(response.status()).toBe(200);
        
        // Parse response body
        const object = await response.json();
        
        // Verify object ID matches requested ID
        expect(object.id).toBe(objectId);
        
        // Verify object name
        expect(object.name).toBe('Apple MacBook Pro 16');
        
        // Verify data properties
        expect(object.data).toHaveProperty('year');
        expect(object.data.year).toBe(2019);
        expect(object.data).toHaveProperty('price');
        expect(object.data.price).toBe(1849.99);
        expect(object.data).toHaveProperty('CPU model');
        expect(object.data['CPU model']).toBe('Intel Core i9');
        
        console.log(`✓ Successfully retrieved object: ${object.name}`);
    });

    /**
     * SCENARIO 3: POST - Create a New Object
     * Purpose: Verify that a new object can be created via POST request
     * Expected: Status 200, response contains created object with generated ID and createdAt timestamp
     */
    test('Scenario 3: POST - Create a new object and verify creation', async ({ request }) => {
        // Prepare new object data
        const newObject = {
            name: 'Samsung Galaxy S23 Ultra',
            data: {
                color: 'Phantom Black',
                capacity: '256 GB',
                price: 1199.99,
                year: 2023
            }
        };
        
        // Send POST request to create new object
        const response = await request.post(BASE_URL, {
            data: newObject
        });
        
        // Verify response status
        expect(response.status()).toBe(200);
        
        // Parse response body
        const createdObject = await response.json();
        
        // Verify created object has an ID
        expect(createdObject).toHaveProperty('id');
        expect(createdObject.id).toBeTruthy();
        
        // Verify object name matches
        expect(createdObject.name).toBe(newObject.name);
        
        // Verify data properties match
        expect(createdObject.data.color).toBe(newObject.data.color);
        expect(createdObject.data.capacity).toBe(newObject.data.capacity);
        expect(createdObject.data.price).toBe(newObject.data.price);
        expect(createdObject.data.year).toBe(newObject.data.year);
        
        // Verify createdAt timestamp exists
        expect(createdObject).toHaveProperty('createdAt');
        expect(createdObject.createdAt).toBeTruthy();
        
        // Verify createdAt is a valid ISO date
        const createdDate = new Date(createdObject.createdAt);
        expect(createdDate.toString()).not.toBe('Invalid Date');
        
        console.log(`✓ Successfully created object with ID: ${createdObject.id}`);
        
        // Optional: Verify object can be retrieved
        const getResponse = await request.get(`${BASE_URL}/${createdObject.id}`);
        expect(getResponse.status()).toBe(200);
        const retrievedObject = await getResponse.json();
        expect(retrievedObject.id).toBe(createdObject.id);
        
        console.log(`✓ Verified created object can be retrieved`);
    });

    /**
     * SCENARIO 4: PUT - Update an Existing Object
     * Purpose: Verify that an existing object can be completely updated
     * Expected: Status 200, response contains updated object with updatedAt timestamp
     */
    test('Scenario 4: PUT - Update existing object and verify changes', async ({ request }) => {
        // Step 1: Create a new object first
        const initialObject = {
            name: 'Test Device',
            data: {
                color: 'Red',
                price: 499.99
            }
        };
        
        const createResponse = await request.post(BASE_URL, {
            data: initialObject
        });
        expect(createResponse.status()).toBe(200);
        const createdObject = await createResponse.json();
        const objectId = createdObject.id;
        
        console.log(`✓ Created test object with ID: ${objectId}`);
        
        // Step 2: Update the object using PUT
        const updatedObject = {
            name: 'Updated Test Device',
            data: {
                color: 'Blue',
                price: 599.99,
                warranty: '2 years'
            }
        };
        
        const updateResponse = await request.put(`${BASE_URL}/${objectId}`, {
            data: updatedObject
        });
        
        // Verify response status
        expect(updateResponse.status()).toBe(200);
        
        // Parse response body
        const updated = await updateResponse.json();
        
        // Verify ID remains the same
        expect(updated.id).toBe(objectId);
        
        // Verify name is updated
        expect(updated.name).toBe(updatedObject.name);
        
        // Verify data is updated
        expect(updated.data.color).toBe(updatedObject.data.color);
        expect(updated.data.price).toBe(updatedObject.data.price);
        expect(updated.data.warranty).toBe(updatedObject.data.warranty);
        
        // Verify updatedAt timestamp exists
        expect(updated).toHaveProperty('updatedAt');
        expect(updated.updatedAt).toBeTruthy();
        
        console.log(`✓ Successfully updated object ID: ${objectId}`);
        
        // Step 3: Retrieve the object to confirm update persisted
        const getResponse = await request.get(`${BASE_URL}/${objectId}`);
        const retrievedObject = await getResponse.json();
        expect(retrievedObject.name).toBe(updatedObject.name);
        expect(retrievedObject.data.color).toBe('Blue');
        
        console.log(`✓ Verified updates persisted in database`);
    });

    /**
     * SCENARIO 5: DELETE - Delete an Object
     * Purpose: Verify that an object can be deleted and is no longer accessible
     * Expected: Status 200 for delete, Status 404 when trying to retrieve deleted object
     */
    test('Scenario 5: DELETE - Delete an object and verify deletion', async ({ request }) => {
        // Step 1: Create a new object to delete
        const objectToDelete = {
            name: 'Temporary Device',
            data: {
                color: 'Green',
                price: 299.99,
                temporary: true
            }
        };
        
        const createResponse = await request.post(BASE_URL, {
            data: objectToDelete
        });
        expect(createResponse.status()).toBe(200);
        const createdObject = await createResponse.json();
        const objectId = createdObject.id;
        
        console.log(`✓ Created temporary object with ID: ${objectId}`);
        
        // Step 2: Verify object exists before deletion
        const getBeforeDelete = await request.get(`${BASE_URL}/${objectId}`);
        expect(getBeforeDelete.status()).toBe(200);
        
        // Step 3: Delete the object
        const deleteResponse = await request.delete(`${BASE_URL}/${objectId}`);
        
        // Verify delete response status
        expect(deleteResponse.status()).toBe(200);
        
        // Parse delete response
        const deleteResult = await deleteResponse.json();
        
        // Verify response contains message about deletion
        expect(deleteResult).toHaveProperty('message');
        expect(deleteResult.message).toContain(`Object with id = ${objectId}`);
        expect(deleteResult.message).toContain('has been deleted');
        
        console.log(`✓ Successfully deleted object ID: ${objectId}`);
        
        // Step 4: Verify object no longer exists (should return 404)
        const getAfterDelete = await request.get(`${BASE_URL}/${objectId}`);
        expect(getAfterDelete.status()).toBe(404);
        
        const errorResponse = await getAfterDelete.json();
        expect(errorResponse).toHaveProperty('error');
        expect(errorResponse.error).toContain('was not found');
        
        console.log(`✓ Verified object no longer accessible (404)`);
    });

    /**
     * BONUS SCENARIO: GET - Retrieve Multiple Objects by IDs
     * Purpose: Verify that multiple objects can be retrieved in a single request
     * Expected: Status 200, response contains array with requested objects
     */
    test('Bonus Scenario: GET - Retrieve multiple objects by IDs', async ({ request }) => {
        const objectIds = ['1', '5', '10'];
        const queryParams = objectIds.map(id => `id=${id}`).join('&');
        
        // Send GET request with multiple IDs
        const response = await request.get(`${BASE_URL}?${queryParams}`);
        
        // Verify response status
        expect(response.status()).toBe(200);
        
        // Parse response body
        const objects = await response.json();
        
        // Verify response is an array
        expect(Array.isArray(objects)).toBeTruthy();
        
        // Verify correct number of objects returned
        expect(objects.length).toBe(objectIds.length);
        
        // Verify each requested ID is present
        objectIds.forEach(id => {
            const foundObject = objects.find(obj => obj.id === id);
            expect(foundObject).toBeDefined();
        });
        
        // Verify specific objects
        const googlePixel = objects.find(obj => obj.id === '1');
        expect(googlePixel.name).toBe('Google Pixel 6 Pro');
        
        const samsungFold = objects.find(obj => obj.id === '5');
        expect(samsungFold.name).toBe('Samsung Galaxy Z Fold2');
        
        const ipadMini = objects.find(obj => obj.id === '10');
        expect(ipadMini.name).toBe('Apple iPad Mini 5th Gen');
        
        console.log(`✓ Successfully retrieved ${objects.length} objects by IDs`);
    });
});
