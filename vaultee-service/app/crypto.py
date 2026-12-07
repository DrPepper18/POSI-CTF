import random
from Crypto.Util.number import getPrime, long_to_bytes, bytes_to_long
from sympy import nextprime
from libnum import ecc

class LCG:
    def __init__(self, a, c, m, seed):
        self.seed = seed
        self.multiplier = a
        self.increment = c
        self.modulus = m

    def next(self):
        self.seed = (self.multiplier * self.seed + self.increment) % self.modulus
        return self.seed


def generateLCG():
    a = random.randint(1, 60000)
    c = random.randint(2, 91)
    m = getPrime(64)
    seed = random.randint(2 ** 62, 2 ** 64 - 1)
    lcg = LCG(a,c,m,seed)
    return lcg

def encrypt1(m):
    m = bytes_to_long(m.encode())
    p = getPrime(512)
    q = nextprime(2 * p, -1)
    n = p * q
    e = 65537
    ct = pow(m, e, n)
    return (str(ct).encode() + b'|' + str(n).encode()).hex()

def encrypt2(m):
    m = bytes_to_long(m.encode())
    a = 408860907179207318781083434736816553404148851389594277439617579277270307534515620508030932695221177044199623958085709342932164
    b = 23412636644563567818397432431817662212291121154205253779398597992101166422357987747337594812113922773792519255501342398826984
    p_EC = 495710775315724522726101418805243316911115480059748120458634233919797958800657755317793444724510571671345538368878760988440917
    ecBase = ecc.Curve(a, b, p_EC)
    genPoint = (1, 6632338720079376290096523505135536180996481852176863404652705177678412983549025442058407383507124964339319460720367825750749)
    ct = ecBase.power(genPoint, m)
    return (str(ct[0]).encode() + b'|' + str(ct[1]).encode()).hex()
