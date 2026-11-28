from setuptools import setup, find_packages

setup(
    name="fundusguardai",
    version="1.0.0",
    description="Fundus Guard AI is a autonomus Glaucoma detection system using Deep learning and XAI. This doctor advisor system not predict eye glaucoma but also define why it is consider as glaucoma.",
    author="Krishnendu Mitra",
    license="MIT",
    packages=find_packages(),
    package_data={"fundusguardai": ["main.py"]},
    include_package_data=True
)
