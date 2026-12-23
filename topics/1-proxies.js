// Proxy is a JS object with customizable basic operations. They are a kind of object, but they can behave like they have setters and getters,
// so you can use a listener and add logic into this object properties.
// Like me: { name: 'Beto', age: 40 }
// Without a proxy you can use me.age = -10
// With a proxy we can listen to changes into the "age" prop and add logic to it.
// We could for example throw an error like "Age must be positive"
console.log('====== JS - Proxies =======')
console.log('Accessing properties like with usual objects:')
const address = {
  address: 'Street of something, 55',
  country: 'Portugal',
  city: 'Porto',
}

const proxyAddress = new Proxy(address, {
  // Get trap
  get(target, prop) {
    return target[prop]
  },
})

console.log('\nNot proxied address object\n')
console.log(address)

console.log('\nAcessing the proxied address properties\n')
console.log(proxyAddress.country)
console.log(proxyAddress.city)

// Adding logic to it
let person = {
  name: 'Something',
  age: 0,
  lastName: 'Costa',
}

person = new Proxy(person, {
  // Get trap - read
  get(target, prop) {
    if (prop === 'lastName') {
      throw new Error('Access denied.')
    }
    return target[prop]
  },

  // Set trap - write
  set(target, prop, value) {
    if (prop === 'name' && typeof value !== 'string') {
      throw new Error('Name must be string')
    } else if (prop === 'age') {
      if (isNaN(value)) throw new Error('Age must be a number')
      if (!isNaN(value) && value < 0) throw new Error('Age must be above 0')
    }
    target[prop] = value
    return target[prop]
  },
})

console.log('\n==== Defensive programming =====\n')
console.log('Protecting properties access - last name\n')

console.log('Original person object\n')
console.log(person)
// console.log(person.lastName) //! Error
console.log(`
Person name: ${person.name}
`)

console.log('Set trap to avoid setting name to number or other type that is not a string\n')
console.log(person)
// person.name = 1234 //! Error
person.name = 'Bob'
// person.age = 'Twelve' //! Error
// person.age = -5 //! Error
person.age = 40

console.log('Modified person: ')
console.log(person)

// Auto fallbacks - Default values
console.log(`
=== Default values and fallbacks ===
`)

const car = {
  make: 'Ford',
  model: 'Mustang',
  year: 2024,
  engine: '4.8L V8',
  isElectric: false,
}

console.log('Car model:')
console.table(car)

const proxiedCar = new Proxy(car, {
  get(target, prop) {
    return prop in target ? prop[target] : 'Property does not exist in Ford Mustang'
  },

  set(target, prop, value) {
    if (prop === 'engine' || prop === 'model') {
      console.log('Not allowed')
      return `${prop} cannot be modified`
    }

    target[prop] = value
    return target[prop]
  },
})

// console.log('Check for object color: ', proxiedCar.color) //! Not found
console.log(proxiedCar)
console.log('Will not crash due to undefined prop.')

console.log(`
Unlike object.freeze, protect the prop you want, like engine here.`)
console.log('Setting engine to 5.0 V10: ')
proxiedCar.engine = '5.0 V10'

console.log(`Changing the year to 2025. Set year 2025, result: ${(proxiedCar.year = 2025)}
`)

console.log(proxiedCar)

// console.table(proxiedCar) // ! Behaves differently from Object, this will give undefined values

// Dynamic properties
console.log(`
======= Dynamic properties =======
`)

let product = {
  type: 'Toy',
  model: 'T-Rex',
  price: 100,
  discount: 0.2,
}

console.log(product)
console.log('Using dynamic prop for generating finalPrice based on discount:')

product = new Proxy(product, {
  get(target, prop) {
    // Could be an API call
    if (prop === 'finalPrice') {
      return target.price * (1 - target.discount)
    }

    return target[prop]
  },
})

console.log('Discounted price is: ', product.finalPrice)

// Sure it could be a function, but since it is something inside the proxy, it will go with the proxy everywhere
// so the same logic could be called in places that get the object
// ! Downside: TypeScript will complain since it does not know about the dynamic prop.
// Same for Object.keys()

console.log(`
====== Reflect API ====== 
`)
// Recommended way to use proxies
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Proxy
// The Reflect method still interacts with the object through object internal methods — it doesn't "de-proxify"
// the proxy if it's invoked on a proxy.

const target = {
  message1: 'hello',
  message2: 'everyone',
}

const handler = {
  get(target, prop, receiver) {
    if (prop === 'message2') {
      return 'world'
    }
    return Reflect.get(...arguments)
  },

  set(target, prop, value) {
    console.log(`Intercepted set: ${prop} = ${value}`)
    Reflect.set(target, prop, value)
  },
}

const proxyRef = new Proxy(target, handler)

console.log(proxyRef.message1) // hello
console.log(proxyRef.message2) // world
proxyRef.message1 = 'Message 2 will still be world due to the trap'
proxyRef.message2 = ' with the Reflect.set'

console.log(`New messages. 
1: ${proxyRef.message1}. 
2: ${proxyRef.message2}.
`)
